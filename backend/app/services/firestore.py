import os
import firebase_admin
from firebase_admin import credentials, firestore

_db = None


def init_firestore():
    global _db
    if firebase_admin._apps:
        _db = firestore.client()
        return
    cred_path = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS")
    if cred_path:
        cred = credentials.Certificate(cred_path)
    else:
        cred = credentials.ApplicationDefault()
    firebase_admin.initialize_app(cred)
    _db = firestore.client()


def get_db() -> firestore.Client:
    global _db
    if _db is None:
        init_firestore()
    return _db
