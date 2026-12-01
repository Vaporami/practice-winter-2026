from flask import Flask
import sqlalchemy as sqlal

app = Flask(__name__)

@app.route("/")
def index():
    return "App works!"

if __name__ == "__main__":
    engine = sqlal.create_engine("sqlite:///:memory:", echo = True)
    with engine.connect() as conn:
        result = conn.execute(sqlal.text("select 'hello world'"))
        print(result.all())
    # app.run(port = 5000)

