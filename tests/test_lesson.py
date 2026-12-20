from server import demo_courses
from tests.test_app import clean, client, user  # noqa: F401


def test_course_reader_and_personal_progress(tmp_path, monkeypatch):
    monkeypatch.setattr(demo_courses, "DATA", tmp_path)
    demo_courses.load()
    student, other = user("reader"), user("other")
    courses = [r for r in student.get("/api/public/resources").json() if r["id"].startswith("sunum-ders-")]
    assert len(courses) == 6
    for course in courses:
        path = "/api/resources/" + course["id"]
        lesson = student.get(path).json()
        assert lesson["author"] == course["author"]
        assert len(lesson["pages"]) == 2 and len(lesson["study"]) == 3
        assert student.get(path + "/study-sheet").content.startswith(b"%PDF")
        assert student.get(path + "/export").status_code == 403
        assert student.get(path + "/package").status_code == 403
    assert client().get(path + "/study-sheet").status_code == 401
    assert student.post(path + "/mark?page=1&saved=1").is_success
    assert student.get(path).json()["mark"]["position"] == 1
    assert student.post(path + "/mark?page=1&done=true&event=lesson-12345").is_success
    assert student.get(path).json()["mark"]["done"] == 1
    assert other.get(path).json()["mark"] == {}
