# Community Curated AI creator lists

Data for the MMF AI Creator Filter browser extension.

- `creators/` has one JSON file per creator. This contains the flagged accounts.
- `lists.json` is generated from those files. The extension downloads only this file. Do not edit it by hand.

## Add, update or remove a creator
Open the Actions tab, choose "Add or remove a creator", press Run workflow, and fill in:
- action: `sloplist` (AI creator), `warnlist` (highly suspect), `traitorlist` (used to make human work, switched to AI) or `remove`
- profiles: profile URLs separated by spaces (MyMiniFactory, Cults, Kickstarter)
- evidence: links separated by spaces (not needed for remove)

If one of the profile URLs is already listed, that record is updated: new accounts and evidence are added and the level is changed. Otherwise a new record is created.

## Edit by hand
Create `creators/<id>.json`; the file name must equal the `id`:

    {
      "id": "mmf-examplecreator",
      "level": "sloplist",
      "accounts": [
        { "site": "mmf", "handle": "examplecreator" },
        { "site": "cults", "handle": "examplecreator" }
      ],
      "evidence": ["https://example.com/post"],
      "added": "2026-12-02"
    }

`level` is `sloplist`, `warnlist` or `traitorlist`; sites are `mmf`, `cults`, `ks`. A workflow validates every record and rebuilds `lists.json`. If a record has a mistake, the check fails and the last good `lists.json` stays live.
