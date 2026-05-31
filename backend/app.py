from flask import Flask
from flask_cors import CORS

from backend.routes.patient_routes import routes


app = Flask(__name__)

CORS(app)

app.register_blueprint(routes)


@app.route("/")
def home():

    return "AI Health Prediction API Running"


if __name__ == "__main__":

    app.run(
        debug=True,
        host="0.0.0.0",
        port=5000
    )