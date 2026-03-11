import os
import logging
from typing import List, Dict, Any, Optional
from pathlib import Path
import chromadb
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_core.prompts import PromptTemplate
from langchain_openai import ChatOpenAI
from langchain_core.documents import Document
from deep_translator import GoogleTranslator
import speech_recognition as sr
from gtts import gTTS
import tempfile
import warnings
warnings.filterwarnings("ignore")

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class MultilingualRAGChatbot:
    def __init__(self, documents_path: str, openai_api_key: str):
        """
        Initialize the multilingual RAG chatbot.
        Uses GitHub Models API (gpt-4o-mini) via the provided PAT token.

        Args:
            documents_path: Path to directory containing PDF documents
            openai_api_key: GitHub PAT token for GitHub Models API access
        """
        self.documents_path = documents_path
        self.openai_api_key = openai_api_key

        # Initialize components
        self.vectorstore = None
        self.llm = None
        self.recognizer = sr.Recognizer()

        # Supported languages
        self.supported_languages = {
            'en': 'English',
            'ta': 'Tamil',
            'te': 'Telugu',
            'hi': 'Hindi'
        }

        self.initialize_rag_system()

    def initialize_rag_system(self):
        """Initialize the RAG system with document processing"""
        try:
            # Load and process documents
            documents = self.load_and_process_documents()

            # Create embeddings and vector store
            embeddings = HuggingFaceEmbeddings(
                model_name="sentence-transformers/all-MiniLM-L6-v2"
            )

            self.vectorstore = Chroma.from_documents(
                documents=documents,
                embedding=embeddings,
                persist_directory="./chroma_db"
            )

            # Create LLM using GitHub Models API (OpenAI-compatible endpoint)
            self.llm = ChatOpenAI(
                model="gpt-4o-mini",
                api_key=self.openai_api_key,
                base_url="https://models.inference.ai.azure.com",
                temperature=0.1,
            )

            logger.info("RAG system initialized successfully")

        except Exception as e:
            logger.error(f"Error initializing RAG system: {e}")
            raise

    def load_and_process_documents(self) -> List[Document]:
        """Load and process PDF documents from the specified directory"""
        documents = []
        pdf_files = list(Path(self.documents_path).glob("*.pdf"))

        if not pdf_files:
            raise ValueError(f"No PDF files found in {self.documents_path}")

        for pdf_file in pdf_files:
            try:
                loader = PyPDFLoader(str(pdf_file))
                pdf_documents = loader.load()

                # Split documents into chunks
                text_splitter = RecursiveCharacterTextSplitter(
                    chunk_size=1000,
                    chunk_overlap=200
                )

                split_documents = text_splitter.split_documents(pdf_documents)
                documents.extend(split_documents)

                logger.info(f"Processed {pdf_file.name}: {len(split_documents)} chunks")

            except Exception as e:
                logger.warning(f"Failed to process {pdf_file.name}: {e}")
                continue

        return documents

    def translate_text(self, text: str, target_lang: str = 'en') -> str:
        """Translate text to target language using deep-translator"""
        try:
            if target_lang == 'en':
                return text

            translated = GoogleTranslator(source='en', target=target_lang).translate(text)
            return translated if translated else text
        except Exception as e:
            logger.error(f"Translation error: {e}")
            return text

    def speech_to_text(self, audio_file_path: Optional[str] = None) -> str:
        """Convert speech to text from an audio file"""
        try:
            if audio_file_path:
                # Process audio file
                with sr.AudioFile(audio_file_path) as source:
                    audio = self.recognizer.record(source)
            else:
                return "No audio file provided"

            text = self.recognizer.recognize_google(audio)
            return text

        except sr.UnknownValueError:
            return "Sorry, I could not understand the audio"
        except sr.RequestError as e:
            return f"Error with speech recognition service: {e}"
        except Exception as e:
            logger.error(f"Speech to text error: {e}")
            return "Error processing audio"

    def text_to_speech(self, text: str, lang: str = 'en') -> str:
        """Convert text to speech and return audio file path"""
        try:
            tts = gTTS(text=text, lang=lang, slow=False)

            # Create temporary file
            with tempfile.NamedTemporaryFile(delete=False, suffix='.mp3') as tmp_file:
                tts.save(tmp_file.name)
                return tmp_file.name

        except Exception as e:
            logger.error(f"Text to speech error: {e}")
            return ""

    def ask_question(self, question: str, lang: str = 'en') -> Dict[str, Any]:
        """Ask a question and get response in specified language"""
        try:
            # Simple RAG implementation without complex chains
            retriever = self.vectorstore.as_retriever(search_kwargs={"k": 3})
            relevant_docs = retriever.invoke(question)

            # Create context from relevant documents
            context = "\n".join([doc.page_content for doc in relevant_docs])

            # Create prompt
            prompt = f"""Use the following context to answer the question. If you don't know, say so.
            
            Context: {context}
            
            Question: {question}
            Answer:"""

            # Get answer from LLM (ChatOpenAI returns AIMessage, extract .content)
            response = self.llm.invoke(prompt)
            answer = response.content

            # Get sources
            sources = list(set(
                os.path.basename(doc.metadata.get("source", "Unknown"))
                for doc in relevant_docs
            ))

            # Translate answer if needed
            if lang != 'en':
                answer = self.translate_text(answer, lang)

            return {
                "answer": answer,
                "sources": sources,
                "language": lang,
                "success": True
            }

        except Exception as e:
            logger.error(f"Error answering question: {e}")
            return {
                "answer": f"Sorry, I encountered an error: {str(e)}",
                "sources": [],
                "language": lang,
                "success": False
            }

    def process_voice_query(self, audio_file_path: Optional[str] = None, lang: str = 'en') -> Dict[str, Any]:
        """Process voice query and return voice response"""
        try:
            # Convert speech to text
            question_text = self.speech_to_text(audio_file_path)

            if "error" in question_text.lower() or "sorry" in question_text.lower():
                return {
                    "text_response": question_text,
                    "audio_response": "",
                    "sources": [],
                    "success": False
                }

            # Get answer
            response = self.ask_question(question_text, lang)

            # Convert answer to speech
            audio_file = self.text_to_speech(response["answer"], lang)

            return {
                "text_response": response["answer"],
                "audio_response": audio_file,
                "question": question_text,
                "sources": response["sources"],
                "success": response["success"]
            }

        except Exception as e:
            logger.error(f"Error processing voice query: {e}")
            return {
                "text_response": f"Error processing voice query: {str(e)}",
                "audio_response": "",
                "sources": [],
                "success": False
            }

    def get_supported_languages(self) -> Dict[str, str]:
        """Get list of supported languages"""
        return self.supported_languages


# Example usage
def main():
    # Initialize chatbot using GitHub PAT
    api_key = os.getenv("GITHUB_TOKEN", "your-github-pat-here")

    chatbot = MultilingualRAGChatbot(
        documents_path=os.path.join(os.path.dirname(__file__), "documents"),
        openai_api_key=api_key
    )

    # Test text query
    print("Testing text query...")
    response = chatbot.ask_question("What are the public health guidelines for floods?", "en")
    print(f"Answer: {response['answer']}")
    print(f"Sources: {response['sources']}")

    # Test multilingual query
    print("\nTesting multilingual query...")
    response = chatbot.ask_question("What are the public health guidelines for floods?", "hi")
    print(f"Answer (Hindi): {response['answer']}")

if __name__ == "__main__":
    main()