from backend.database.db import collection


def create_patient(data):

    return collection.insert_one(data)


def get_all_patients():

    return list(collection.find())


def get_patient_by_id(id):

    return collection.find_one(
        {"_id": id}
    )


def update_patient(id, data):

    return collection.update_one(
        {"_id": id},
        {"$set": data}
    )


def delete_patient(id):

    return collection.delete_one(
        {"_id": id}
    )