# Add stores to Manatan

Open [one-tap setup](./add-repo/) to add Manatan Community, Mihon and Aniyomi.
Use [manual setup](./add-repo/?open=0#manual) to copy individual URLs.
[Versions before 6.4.28](./add-repo/?format=legacy) use separate Community feeds.

```text
manatan://add-repos?name=All+Repositories&source=manatan-community&mangaUrl=https%3A%2F%2Fgithub.com%2FManatan-Community%2Fextensions%2Freleases%2Flatest%2Fdownload%2Fstore.mns&mangaUrl=https%3A%2F%2Fraw.githubusercontent.com%2Fkeiyoushi%2Fextensions%2Frepo%2Findex.pb&videoUrl=https%3A%2F%2Fgithub.com%2FManatan-Community%2Fextensions%2Freleases%2Flatest%2Fdownload%2Fstore.mns&videoUrl=https%3A%2F%2Fraw.githubusercontent.com%2Fyuzono%2Fanime-repo%2Frepo%2Findex.min.json&novelUrl=https%3A%2F%2Fgithub.com%2FManatan-Community%2Fextensions%2Freleases%2Flatest%2Fdownload%2Fstore.mns
```

The mixed store appears under each media type. Preserve repeated query keys
for Mihon (manga) and Aniyomi (video). Omit creation because it takes
precedence over the URL list. A single URL uses manatan://add-repo with
media and url. Android uses the same parameters with the manatan scheme
and com.mangatan.app package. Its browser fallback keeps the category and
format and sets open=0 to prevent a launch loop.
