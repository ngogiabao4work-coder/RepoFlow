"""Small local exercises. Only the installed packages run, with fixed inputs."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / ".cache" / "python"))


def read_repo(missing):
    import requests

    name = "psf/khong-co-repo-nay" if missing else "psf/requests"
    response = requests.get("http://127.0.0.1:4318/example/repos/" + name, timeout=5)
    try:
        response.raise_for_status()
    except requests.HTTPError:
        return response.status_code, "HTTPError · Dừng trước khi đọc số sao."
    stars = response.json()["stargazers_count"]
    return response.status_code, f"stargazers_count = {stars}"


def match_lesson(missing):
    from flask import Flask

    app = Flask(__name__)

    @app.get("/lessons/<int:id>")
    def lesson(id):
        return {"id": id, "title": "Làm quen với Flask"}

    with app.test_client() as client:
        result = client.get("/lessons/abc" if missing else "/lessons/7")
        if result.status_code == 404:
            return 404, "Đường dẫn không khớp · Hàm lấy bài chưa chạy."
        return result.status_code, json.dumps(result.get_json(), ensure_ascii=False)


if __name__ == "__main__":
    handler = {"requests": read_repo, "flask": match_lesson}[sys.argv[1]]
    status, text = handler(sys.argv[2] == "1")
    print(json.dumps({"status": status, "text": text}))
