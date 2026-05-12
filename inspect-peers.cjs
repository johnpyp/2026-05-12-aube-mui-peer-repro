const { createRequire } = require("node:module");
const path = require("node:path");

const expected = process.argv[2];
const rootRequire = createRequire(path.join(__dirname, "package.json"));

function tryResolve(fromRequire, id) {
  try {
    return fromRequire.resolve(id);
  } catch (error) {
    return `${error.code}: ${error.message.split("\n")[0]}`;
  }
}

function isResolved(resolved) {
  return path.isAbsolute(resolved);
}

const jsonViewerEntry = tryResolve(rootRequire, "@textea/json-viewer");
const jsonViewerRequire = isResolved(jsonViewerEntry) ? createRequire(jsonViewerEntry) : rootRequire;

const materializedPeerIds = [
  "@mui/material",
  "@emotion/react",
  "@emotion/styled",
];

const peerIds = [
  ...materializedPeerIds,
  "react",
  "react-dom",
];

console.log(`@textea/json-viewer`.padEnd(24), jsonViewerEntry);

const peerResults = peerIds.map((peerId) => {
  const resolved = tryResolve(jsonViewerRequire, peerId);
  console.log(peerId.padEnd(24), resolved);
  return { peerId, resolved };
});

const missingMaterializedPeers = peerResults.filter(
  ({ peerId, resolved }) => materializedPeerIds.includes(peerId) && !isResolved(resolved),
);

if (expected === "present" && missingMaterializedPeers.length > 0) {
  console.error(`\nExpected MUI and Emotion peers to resolve, but these were missing:`);
  for (const { peerId } of missingMaterializedPeers) console.error(`- ${peerId}`);
  process.exit(1);
}

if (expected === "missing" && missingMaterializedPeers.length === 0) {
  console.error(`\nExpected at least one MUI or Emotion peer to be missing, but all resolved.`);
  process.exit(1);
}
