import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { withAuth } from "@/lib/firebase/auth";

export const POST = withAuth(async (req, _ctx, decoded) => {
    try {
        const uid = decoded.uid;
        const { all, ids } = await req.json();
        const db = getAdminDb();
        if (all) {
            const snap = await db.collection("notifications")
                .where("targetUid", "==", uid).where("read", "==", false).get();
            const batch = db.batch();
            snap.docs.forEach(d => batch.update(d.ref, { read: true }));
            await batch.commit();
        } else if (ids?.length) {
            const batch = db.batch();
            ids.forEach(id => batch.update(db.collection("notifications").doc(id), { read: true }));
            await batch.commit();
        }
        return NextResponse.json({ success: true });
    } catch (e) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
});
