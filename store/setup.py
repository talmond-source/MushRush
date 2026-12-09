"""One-time TestFlight setup for MushRush, safe to run again:
1. register the bundle ID com.zanmannstudios.mushrush (needed before the app record can be made in App Store Connect)
2. if the app record exists, make an internal TestFlight group "Me" that gets every build, with the account holder in it
3. list the latest builds and their processing state"""
import os
from asc import call
BUNDLE, NAME = "com.zanmannstudios.mushrush", "MushRush"
EMAIL, FIRST, LAST = os.environ["TESTER_EMAIL"], os.environ.get("TESTER_FIRST", ""), os.environ.get("TESTER_LAST", "")
ids = call("GET", f"/bundleIds?filter[identifier]={BUNDLE}")["data"]
if not ids:
    call("POST", "/bundleIds", {"data": {"type": "bundleIds", "attributes": {"identifier": BUNDLE, "name": NAME, "platform": "IOS"}}})
    print("BUNDLE ID registered:", BUNDLE)
else:
    print("BUNDLE ID already registered:", BUNDLE)
apps = call("GET", f"/apps?filter[bundleId]={BUNDLE}")["data"]
if not apps:
    print("APP RECORD: not made yet. Make it in App Store Connect (Apps, +, New App) with bundle ID", BUNDLE); raise SystemExit(0)
app = apps[0]; print("APP RECORD:", app["id"], app["attributes"]["name"])
groups = call("GET", f"/apps/{app['id']}/betaGroups?limit=50")["data"]
g = next((x for x in groups if x["attributes"]["name"] == "Me"), None)
if not g:
    g = call("POST", "/betaGroups", {"data": {"type": "betaGroups", "attributes": {"name": "Me", "isInternalGroup": True, "hasAccessToAllBuilds": True},
        "relationships": {"app": {"data": {"type": "apps", "id": app["id"]}}}}})["data"]
print("GROUP", g["id"])
call("POST", "/betaTesters", {"data": {"type": "betaTesters", "attributes": {"email": EMAIL, "firstName": FIRST, "lastName": LAST},
    "relationships": {"betaGroups": {"data": [{"type": "betaGroups", "id": g["id"]}]}}}}, ok_codes=(409,))
print("TESTERS", [t["attributes"]["email"] for t in call("GET", f"/betaGroups/{g['id']}/betaTesters")["data"]])
for b in call("GET", f"/builds?filter[app]={app['id']}&sort=-uploadedDate&limit=5")["data"]:
    a = b["attributes"]; print("BUILD", a["version"], a["processingState"])
