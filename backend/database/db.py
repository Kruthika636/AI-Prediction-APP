from pymongo import MongoClient

from backend.config.settings import *


client = MongoClient(
    MONGO_URI
)

db = client[DB_NAME]

collection = db[COLLECTION]