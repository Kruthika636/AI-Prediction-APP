from bson.objectid import ObjectId

from backend.models.patient_model import *
from backend.services.ai_service import predict_health
from backend.utils.validators import *


def add_patient(data):

    if not is_valid_email(data["email"]):
        return {"message": "Invalid Email"}

    if not is_valid_dob(data["dob"]):
        return {"message": "Invalid DOB"}

    glucose = float(data["glucose"])
    hb = float(data["hb"])
    cholesterol = float(data["cholesterol"])

    prediction = predict_health(
        glucose,
        hb,
        cholesterol
    )

    patient = {

        "name": data["name"],
        "dob": data["dob"],
        "email": data["email"],

        "glucose": glucose,
        "haemoglobin": hb,
        "cholesterol": cholesterol,

        "remarks": prediction,
        "prediction": prediction

    }

    result = create_patient(patient)

    return {

        "message": "Patient Added Successfully",
        "id": str(result.inserted_id),
        "remarks": patient["remarks"],
        "prediction": patient["prediction"]

    }


def get_patients():

    patients = get_all_patients()

    for patient in patients:

        patient["_id"] = str(
            patient["_id"]
        )

    return patients


def update_patient_controller(id, data):

    glucose = float(data["glucose"])
    hb = float(data["hb"])
    cholesterol = float(data["cholesterol"])

    prediction = predict_health(
        glucose,
        hb,
        cholesterol
    )

    updated_data = {

        "name": data["name"],
        "dob": data["dob"],
        "email": data["email"],

        "glucose": glucose,
        "haemoglobin": hb,
        "cholesterol": cholesterol,

        "remarks": prediction,
        "prediction": prediction

    }

    update_patient(
        ObjectId(id),
        updated_data
    )

    return {
        "message": "Updated Successfully"
    }


def delete_patient_controller(id):

    delete_patient(
        ObjectId(id)
    )

    return {
        "message": "Deleted Successfully"
    }