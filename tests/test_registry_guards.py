import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "registry"))

from server import reject_media  # noqa: E402


class RejectMediaTests(unittest.TestCase):
    def test_allows_hash_only_listing(self):
        listing = {
            "id": "abc",
            "title": "Desk",
            "imageHashes": ["a" * 64],
        }
        self.assertIsNone(reject_media(listing))

    def test_rejects_images_key(self):
        self.assertIsNotNone(reject_media({"id": "1", "images": ["x"]}))

    def test_rejects_data_image(self):
        self.assertIsNotNone(
            reject_media({"id": "1", "title": "x", "note": "data:image/png;base64,AAAA"})
        )

    def test_rejects_bad_hash(self):
        self.assertIsNotNone(reject_media({"imageHashes": ["not-a-hash"]}))


class SortFilterContractTests(unittest.TestCase):
    def test_sort_filter_schema_exists(self):
        path = ROOT / "docs" / "contracts" / "sort-filter.schema.json"
        data = json.loads(path.read_text(encoding="utf-8"))
        self.assertIn("newest", data["properties"]["sort"]["enum"])
        self.assertIn("price_asc", data["properties"]["sort"]["enum"])


class ListingContractTests(unittest.TestCase):
    def test_listing_schema_forbids_media_keys(self):
        path = ROOT / "docs" / "contracts" / "listing.schema.json"
        data = json.loads(path.read_text(encoding="utf-8"))
        forbidden = {item["required"][0] for item in data["not"]["anyOf"]}
        self.assertTrue({"images", "imageData", "photos", "media", "base64"} <= forbidden)


if __name__ == "__main__":
    unittest.main()
