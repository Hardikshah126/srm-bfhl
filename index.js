const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const USER_ID = "Hardik_Shah";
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

    if (!isValidEntry(entry)) {
      invalidEntries.push(raw);
      continue;
    }

    if (entry[0] === entry[3]) {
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
    const [parent, child] = edge.split("->");
    allNodes.add(parent);
    allNodes.add(child);

    if (!childrenMap[parent]) childrenMap[parent] = [];

    if (parentMap[child] === undefined) {
      parentMap[child] = parent;
      childrenMap[parent].push(child);
    }
  }

  const visited = new Set();
  const groups = [];

  function dfs(node, group) {
    if (visited.has(node)) return;
    visited.add(node);
    group.push(node);
    if (childrenMap[node]) {
      for (const child of childrenMap[node]) {
        dfs(child, group);
      }
    }
  }

  const undirectedAdj = {};
  for (const node of allNodes) {
    undirectedAdj[node] = new Set();
  }
  for (const edge of validEdges) {
    const [p, c] = edge.split("->");
    undirectedAdj[p].add(c);
    undirectedAdj[c].add(p);
  }

  const visitedUndirected = new Set();

  function bfsUndirected(start) {
    const group = [];
    const queue = [start];
    visitedUndirected.add(start);
    while (queue.length) {
      const node = queue.shift();
      group.push(node);
      for (const neighbor of undirectedAdj[node]) {
        if (!visitedUndirected.has(neighbor)) {
          visitedUndirected.add(neighbor);
          queue.push(neighbor);
        }
      }
    }
    return group;
  }

  for (const node of allNodes) {
    if (!visitedUndirected.has(node)) {
      const group = bfsUndirected(node);
      groups.push(group);
    }
  }

  return { groups, parentMap, childrenMap };
}

function hasCycle(nodes, childrenMap) {
  const visited = new Set();
  const recStack = new Set();

  function dfs(node) {
    visited.add(node);
    recStack.add(node);
    if (childrenMap[node]) {
      for (const child of childrenMap[node]) {
        if (!visited.has(child)) {
          if (dfs(child)) return true;
        } else if (recStack.has(child)) {
          return true;
        }
      }
    }
    recStack.delete(node);
    return false;
  }

  for (const node of nodes) {
    if (!visited.has(node)) {
      if (dfs(node)) return true;
    }
  }
  return false;
}

function buildTree(root, childrenMap) {
  const obj = {};
  obj[root] = {};
  function fill(node, target) {
    if (childrenMap[node]) {
      for (const child of childrenMap[node]) {
        target[child] = {};
        fill(child, target[child]);
      }
    }
  }
  fill(root, obj[root]);
  return obj;
}

function calcDepth(root, childrenMap) {
  function dfs(node) {
    if (!childrenMap[node] || childrenMap[node].length === 0) return 1;
    let max = 0;
    for (const child of childrenMap[node]) {
      max = Math.max(max, dfs(child));
    }
    return 1 + max;
  }
  return dfs(root);
}

app.post("/bfhl", (req, res) => {
  const { data } = req.body;

  if (!Array.isArray(data)) {
    return res.status(400).json({ error: "data must be an array" });
  }

  const { validEdges, invalidEntries, duplicateEdges } = parseEdges(data);
  const { groups, parentMap, childrenMap } = buildGroups(validEdges);

  const hierarchies = [];
  let totalTrees = 0;
  let totalCycles = 0;
  let largestRoot = null;
  let largestDepth = -1;

  for (const group of groups) {
    const roots = group.filter((n) => parentMap[n] === undefined);
    let root;

    if (roots.length > 0) {
      root = roots.sort()[0];
    } else {
      root = group.slice().sort()[0];
    }

    const cyclic = hasCycle(group, childrenMap);

    if (cyclic) {
      totalCycles++;
      hierarchies.push({ root, tree: {}, has_cycle: true });
    } else {
      totalTrees++;
      const tree = buildTree(root, childrenMap);
      const depth = calcDepth(root, childrenMap);

      if (
        depth > largestDepth ||
        (depth === largestDepth && root < largestRoot)
      ) {
        largestDepth = depth;
        largestRoot = root;
      }

      hierarchies.push({ root, tree, depth });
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
      largest_tree_root: largestRoot,
    },
  });
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});