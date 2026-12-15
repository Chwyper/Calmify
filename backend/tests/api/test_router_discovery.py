def test_all_router_files_are_registered(client):
    # lewat OpenAPI supaya tidak bergantung pada struktur internal routing FastAPI
    paths = set(client.get("/openapi.json").json()["paths"])
    assert {"/api/health", "/api/categories", "/api/assessment/diagnose", "/api/chat"} <= paths
