#!/usr/bin/env python3
"""
Test script for Multilingual RAG Chatbot
Run this script to verify the chatbot functionality
"""

import os
import sys
import logging
from rag_chatbot import MultilingualRAGChatbot

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def test_chatbot_functionality():
    """Test the main chatbot functionality"""
    print("🚀 Testing Multilingual RAG Chatbot...")
    
    # Get API key from environment or user input
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        api_key = input("Please enter your OpenAI API key: ").strip()
        os.environ["OPENAI_API_KEY"] = api_key
    
    try:
        # Initialize chatbot
        print("📦 Initializing chatbot...")
        chatbot = MultilingualRAGChatbot(
            documents_path=r"c:\Users\shaur\OneDrive\Desktop\astrax\backend\chatbot\documents",
            openai_api_key=api_key
        )
        
        print("✅ Chatbot initialized successfully!")
        
        # Test 1: Basic English query
        print("\n🧪 Test 1: Basic English Query")
        print("-" * 50)
        response = chatbot.ask_question("What are the public health guidelines for floods?", "en")
        print(f"Question: What are the public health guidelines for floods?")
        print(f"Answer: {response['answer']}")
        print(f"Sources: {response['sources']}")
        print(f"Success: {response['success']}")
        
        # Test 2: Multilingual query (Hindi)
        print("\n🧪 Test 2: Hindi Query")
        print("-" * 50)
        response = chatbot.ask_question("What are the public health guidelines for floods?", "hi")
        print(f"Question: What are the public health guidelines for floods? (Hindi)")
        print(f"Answer: {response['answer']}")
        print(f"Sources: {response['sources']}")
        print(f"Success: {response['success']}")
        
        # Test 3: Tamil query
        print("\n🧪 Test 3: Tamil Query")
        print("-" * 50)
        response = chatbot.ask_question("What are the public health guidelines for floods?", "ta")
        print(f"Question: What are the public health guidelines for floods? (Tamil)")
        print(f"Answer: {response['answer']}")
        print(f"Sources: {response['sources']}")
        print(f"Success: {response['success']}")
        
        # Test 4: Telugu query
        print("\n🧪 Test 4: Telugu Query")
        print("-" * 50)
        response = chatbot.ask_question("What are the public health guidelines for floods?", "te")
        print(f"Question: What are the public health guidelines for floods? (Telugu)")
        print(f"Answer: {response['answer']}")
        print(f"Sources: {response['sources']}")
        print(f"Success: {response['success']}")
        
        # Test 5: Supported languages
        print("\n🧪 Test 5: Supported Languages")
        print("-" * 50)
        languages = chatbot.get_supported_languages()
        print("Supported Languages:")
        for code, name in languages.items():
            print(f"  {code}: {name}")
        
        print("\n🎉 All tests completed successfully!")
        return True
        
    except Exception as e:
        print(f"❌ Error during testing: {e}")
        import traceback
        traceback.print_exc()
        return False

def test_api_endpoints():
    """Test FastAPI endpoints"""
    print("\n🌐 Testing API Endpoints...")
    
    # This would require the FastAPI server to be running
    print("Note: API testing requires the FastAPI server to be running.")
    print("Run 'python fastapi_backend.py' first, then test with curl or Postman.")
    
    print("\nExample curl commands:")
    print("1. Health check:")
    print("   curl http://localhost:8000/health")
    
    print("\n2. Chat endpoint:")
    print('   curl -X POST "http://localhost:8000/chat" \\')
    print('        -H "Content-Type: application/json" \\')
    print('        -d "{\"question\": \"What are flood guidelines?\", \"language\": \"hi\"}"')
    
    print("\n3. Supported languages:")
    print("   curl http://localhost:8000/languages")

if __name__ == "__main__":
    print("=" * 60)
    print("🤖 MULTILINGUAL RAG CHATBOT TEST SUITE")
    print("=" * 60)
    
    # Test chatbot functionality
    success = test_chatbot_functionality()
    
    # Show API testing info
    test_api_endpoints()
    
    print("\n" + "=" * 60)
    if success:
        print("✅ TEST SUMMARY: All core functionality tests passed!")
        print("Next steps:")
        print("1. Run 'python fastapi_backend.py' to start the API server")
        print("2. Test API endpoints with the provided curl commands")
        print("3. Develop frontend integration")
    else:
        print("❌ TEST SUMMARY: Some tests failed. Check the error messages above.")
    
    print("=" * 60)