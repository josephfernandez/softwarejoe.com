import {endpoint} from './hours-api.mjs';

// The public files are also available outside the demo page.
export function examples(from,to) {
  if (from===to || ![from,to].every(v=>/^[a-z]+(?:-[a-z]+)*$/.test(v))) throw Error('Choose two cities');
  const url = 'https://softwarejoe.com'+endpoint(from,to);
  return {
    JavaScript: `async function sharedHours() {
  const url = "${url}"
  const response = await fetch(url)
  if (!response.ok) throw new Error("HTTP " + response.status)
  const data = await response.json()
  const minutes = data.shared_minutes
  if (!Number.isInteger(minutes) || minutes < 0) {
    throw new Error("Missing or invalid minutes")
  }
  return minutes / 60
}

sharedHours().then(console.log).catch(console.error)`,
    Python: `import json
from urllib.request import urlopen

url = "${url}"
with urlopen(url, timeout=10) as response:
    minutes = json.load(response)["shared_minutes"]
if type(minutes) is not int or minutes < 0:
    raise ValueError("Invalid minutes")
print(minutes / 60)`,
    curl: `curl --fail --show-error --silent "${url}"`
  };
}
