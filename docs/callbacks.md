# Add stores to Manatan

Open [one-tap setup](./add-repo/) to add Manatan Community, Mihon and Aniyomi.
Use [manual setup](./add-repo/?open=0#manual) to copy individual URLs.
[Versions before 6.4.28](./add-repo/?format=legacy) use separate Community feeds.

```text
manatan://add-repos?name=All+Repositories&source=manatan-community&mangaUrl=https%3A%2F%2Fgithub.com%2FManatan-Community%2Fextensions%2Freleases%2Flatest%2Fdownload%2Fstore.mns&mangaUrl=https%3A%2F%2Fmanatan-community.github.io%2Fextensions%2Fmihon%2Fstore.mns&videoUrl=https%3A%2F%2Fgithub.com%2FManatan-Community%2Fextensions%2Freleases%2Flatest%2Fdownload%2Fstore.mns&videoUrl=https%3A%2F%2Fmanatan-community.github.io%2Fextensions%2Faniyomi%2Fstore.mns&novelUrl=https%3A%2F%2Fgithub.com%2FManatan-Community%2Fextensions%2Freleases%2Flatest%2Fdownload%2Fstore.mns
```

The mixed store appears under each media type. Preserve repeated query keys
for Mihon (manga) and Aniyomi (video). Omit creation because it takes
precedence over the URL list. A single URL uses manatan://add-repo with
media and url. Android uses the same parameters with the manatan scheme
and com.mangatan.app package. Its browser fallback keeps the category and
format and sets open=0 to prevent a launch loop.

Mihon and Aniyomi each use a forwarding store. Manatan reads the original
catalog on refresh and uses the support links in the forwarding file.
[Manatan 6.4.28–6.4.30](./add-repo/?format=compat) uses the hosted JSON
indexes, which continue to refresh hourly. Existing format=store links
also keep the JSON indexes.
