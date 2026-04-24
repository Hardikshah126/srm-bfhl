const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const USER_ID = "hardikshah_14082004";
const EMAIL_ID = "hs3684@srmist.edu.in";
const COLLEGE_ROLL_NUMBER = "RA2311032010029";

function isValidEntry(entry) {
  const trimmed = entry.trim();
  const regex = /^[A-Z]->[A-Z]$/;
  return regex.test(trimmed);
}

function parseEdges(data) {
  const validEdges = [];
  const invalidEntries = [];
  const duplicateEdges = [];
  const seenEdges = new Set();

  for (const raw of data) {
    const entry = raw.trim();

    if (!isValidEntry(entry) || entry[0] === entry[3]) {
      invalidEntries.push(raw);
      continue;
    }

    if (seenEdges.has(entry)) {
      if (!duplicateEdges.includes(entry)) {
        duplicateEdges.push(entry);
      }
    } else {
      seenEdges.add(entry);
      validEdges.push(entry);
    }
  }

  return { validEdges, invalidEntries, duplicateEdges };
}

function buildGroups(validEdges) {
  const parentMap = {};
  const childrenMap = {};
  const allNodes = new Set();

  for (const edge of validEdges) {
    const [p, c] = edge.split("->");
    allNodes.add(p);
    allNodes.add(c);

    if (!childrenMap[p]) childrenMap[p] = [];

    if (parentMap[c] === undefined) {
      parentMap[c] = p;
      childrenMap[p].push(c);
    }
  }

  const undirected = {};
  for (const node of allNodes) {
    undirected[node] = new Set();
  }

  for (const edge of validEdges) {
    const [p, c] = edge.split("->");
    undirected[p].add(c);
    undirected[c].add(p);
  }

  const visited = new Set();
  const groups = [];

  function bfs(start) {
    const queue = [start];
    const group = [];
    visited.add(start);

    while (queue.length) {
      const node = queue.shift();
      group.push(node);
      for (const nei of undirected[node]) {
        if (!visited.has(nei)) {
          visited.add(nei);
          queue.push(nei);
        }
      }
    }

    return group;
  }

  for (const node of allNodes) {
    if (!visited.has(node)) {
      groups.push(bfs(node));
    }
  }

  return { groups, parentMap, childrenMap };
}

function hasCycle(nodes, childrenMap) {
  const visited = new Set();
  const stack = new Set();

  function dfs(node) {
    visited.add(node);
    stack.add(node);

    if (childrenMap[node]) {
      for (const child of childrenMap[node]) {
        if (!visited.has(child)) {
          if (dfs(child)) return true;
        } else if (stack.has(child)) {
          return true;
        }
      }
    }

    stack.delete(node);
    return false;
  }

  for (const n of nodes) {
    if (!visited.has(n)) {
      if (dfs(n)) return true;
    }
  }

  return false;
}

function buildTree(root, childrenMap) {
  const obj = {};
  obj[root] = {};

  function dfs(node, target) {
    if (!childrenMap[node]) return;
    for (const child of childrenMap[node]) {
      target[child] = {};
      dfs(child, target[child]);
    }
  }

  dfs(root, obj[root]);
  return obj;
}

function depth(root, childrenMap) {
  function dfs(node) {
    if (!childrenMap[node] || childrenMap[node].length === 0) return 1;
    let max = 0;
    for (const c of childrenMap[node]) {
      max = Math.max(max, dfs(c));
    }
    return 1 + max;
  }
  return dfs(root);
}

app.post("/bfhl", (req, res) => {
  const { data } = req.body;

  if (!Array.isArray(data)) {
    return res.status(400).json({ error: "data must be array" });
  }

  const { validEdges, invalidEntries, duplicateEdges } = parseEdges(data);
  const { groups, parentMap, childrenMap } = buildGroups(validEdges);

  let totalTrees = 0;
  let totalCycles = 0;
  let largestRoot = null;
  let largestDepth = -1;

  const hierarchies = [];

  for (const group of groups) {
    const roots = group.filter(n => parentMap[n] === undefined);
    let root = roots.length ? roots.sort()[0] : group.slice().sort()[0];

    const cycle = hasCycle(group, childrenMap);

    if (cycle) {
      totalCycles++;
      hierarchies.push({ root, tree: {}, has_cycle: true });
    } else {
      totalTrees++;
      const tree = buildTree(root, childrenMap);
      const d = depth(root, childrenMap);

      if (d > largestDepth || (d === largestDepth && root < largestRoot)) {
        largestDepth = d;
        largestRoot = root;
      }

      hierarchies.push({ root, tree, depth: d });
    }
  }

  res.json({
    user_id: USER_ID,
    email_id: EMAIL_ID,
    college_roll_number: COLLEGE_ROLL_NUMBER,
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: largestRoot
    }
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT);