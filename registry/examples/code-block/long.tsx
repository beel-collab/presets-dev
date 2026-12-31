import { CodeBlock } from "@/components/presets/code-block";

const code = `# Builds the site and puts it online.
set -euo pipefail

if [ -z "$DEPLOY_TOKEN" ]; then
  echo "Set DEPLOY_TOKEN first." && exit 1
fi

npm ci
npm run lint && npm test
npm run build -- --mode production

version=$(git rev-parse --short HEAD)
tar -czf "site-$version.tar.gz" dist

curl --fail --silent --show-error -X POST "https://deploy.example.com/v1/sites/presets/releases?version=$version" -H "Authorization: Bearer $DEPLOY_TOKEN" --data-binary "@site-$version.tar.gz"

for path in / /pricing /docs; do
  curl --fail --silent --output /dev/null "https://presets.example.com$path"
  echo "ok $path"
done

echo "Version $version is online."`;

export default function CodeBlockLong() {
  return <CodeBlock title="deploy.sh" lang="bash" code={code} lines wrap maxLines={10} className="max-w-2xl" />;
}
