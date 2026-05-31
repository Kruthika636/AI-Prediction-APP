from bson.objectid import ObjectId
from flask import Blueprint
from flask import request
from flask import jsonify

from backend.controllers.patient_controller import *

routes = Blueprint(
    "routes",
    __name__
)


@routes.route("/add", methods=["POST"])
def add():

    data = request.get_json()

    result = add_patient(data)

    return jsonify(result)


@routes.route("/read", methods=["GET"])
def read():

    result = get_patients()

    return jsonify(result)


@routes.route("/update/<id>", methods=["PUT"])
def update(id):

    if not ObjectId.is_valid(id):
        return jsonify({"error": "Invalid patient id"}), 400

    data = request.get_json()

    result = update_patient_controller(
        id,
        data
    )

    return jsonify(result)


@routes.route("/predict", methods=["POST"])
def predict():

    data = request.get_json()
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid input data"}), 400

    try:
        glucose = float(data.get("glucose", 0))
        hb = float(data.get("hb", 0))
        cholesterol = float(data.get("cholesterol", 0))
    except (TypeError, ValueError):
        return jsonify({"error": "Glucose, hb, and cholesterol must be numeric"}), 400

    detail = predict_health(
        glucose,
        hb,
        cholesterol
    )

    try:
        from backend.services.ai_service import predict_verdict
        verdict = predict_verdict(glucose, hb, cholesterol)
    except Exception:
        verdict = None

    response = {"prediction": detail}
    if verdict:
        response["verdict"] = verdict

    return jsonify(response)


@routes.route("/delete/<id>", methods=["DELETE"])
def delete(id):

    if not ObjectId.is_valid(id):
        return jsonify({"error": "Invalid patient id"}), 400

    result = delete_patient_controller(id)

    return jsonify(result)