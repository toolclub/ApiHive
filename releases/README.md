# ApiHive Releases

Pre-built installers are published to GitHub Releases:
https://github.com/toolclub/ApiHive/releases

## Build Instructions

To build installers locally:

```bash
# Windows
pnpm build:win

# macOS  
pnpm build:mac

# Linux
pnpm build:linux
```

Build output will be in `apps/desktop/release/` directory.

## Release Checklist

1. Update version in `apps/desktop/package.json`
2. Update `CHANGELOG.md`
3. Run `pnpm build:win && pnpm build:mac && pnpm build:linux`
4. Upload artifacts to GitHub Releases
5. Tag the release: `git tag v1.0.0 && git push --tags`
