const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ── CONFIG: Update these with your details ──────────────────────────────────
const USER_ID = "AditiS_0506";
const EMAIL_ID = "as0986@srmist.edu.in";
const COLLEGE_ROLL_NUMBER = "RA2311003011714";
// ────────────────────────────────────────────────────────────────────────────

const VALID_EDGE = /^[A-Z]->[A-Z]$/;

function parseAndValidate(data) {
  const invalid_entries = [];
  const duplicate_edges = [];
  const seen_edges = new Set();
  const valid_edges = [];

  for (let raw of data) {
    const entry = String(raw).trim();

    // Check valid format: single uppercase letter -> single uppercase letter
    // Also rejects self-loops like A->A
    if (!VALID_EDGE.test(entry) || entry[0] === entry[3]) {
      invalid_entries.push(raw);
      continue;
    }

    if (seen_edges.has(entry)) {
      // Only push to duplicates once (first repeat only)
      if (!duplicate_edges.includes(entry)) {
        duplicate_edges.push(entry);
      }
    } else {
      seen_edges.add(entry);
      valid_edges.push(entry);
    }
  }

  return { valid_edges, invalid_entries, duplicate_edges };
}

function buildGroups(valid_edges) {
  // Build adjacency and track all nodes
  const children = {}; // parent -> [child, ...]
  const parentCount = {}; // node -> number of parents
  const allNodes = new Set();

  for (const edge of valid_edges) {
    const [parent, child] = edge.split("->");
    allNodes.add(parent);
    allNodes.add(child);

    if (!children[parent]) children[parent] = [];
    if (parentCount[child] === undefined) parentCount[child] = 0;

    // Diamond: only first-encountered parent edge wins
    if (parentCount[child] === 0) {
      children[parent].push(child);
      parentCount[child]++;
    }
    // silently discard subsequent parent edges
  }

  // Find roots: nodes that never appear as a child
  const roots = [...allNodes].filter(
    (n) => (parentCount[n] === undefined || parentCount[n] === 0)
  );

  // Group nodes by connected component using Union-Find
  const parent = {};
  for (const n of allNodes) parent[n] = n;

  function find(x) {
    if (parent[x] !== x) parent[x] = find(parent[x]);
    return parent[x];
  }
  function union(a, b) {
    parent[find(a)] = find(b);
  }

  for (const edge of valid_edges) {
    const [p, c] = edge.split("->");
    union(p, c);
  }

  // Group nodes by component
  const components = {};
  for (const n of allNodes) {
    const rep = find(n);
    if (!components[rep]) components[rep] = [];
    components[rep].push(n);
  }

  return { children, roots: new Set(roots), components, allNodes };
}

function detectCycle(node, children, visited, recStack) {
  visited.add(node);
  recStack.add(node);
  for (const child of (children[node] || [])) {
    if (!visited.has(child)) {
      if (detectCycle(child, children, visited, recStack)) return true;
    } else if (recStack.has(child)) {
      return true;
    }
  }
  recStack.delete(node);
  return false;
}

function buildTree(node, children) {
  const result = {};
  for (const child of (children[node] || [])) {
    result[child] = buildTree(child, children);
  }
  return result;
}

function calcDepth(node, children) {
  const kids = children[node] || [];
  if (kids.length === 0) return 1;
  return 1 + Math.max(...kids.map((c) => calcDepth(c, children)));
}

function processHierarchies(valid_edges) {
  const { children, roots, components } = buildGroups(valid_edges);

  const hierarchies = [];

  for (const [rep, nodes] of Object.entries(components)) {
    // Determine root for this component
    const componentRoots = nodes.filter((n) => roots.has(n)).sort();
    let root;

    if (componentRoots.length > 0) {
      root = componentRoots[0]; // use first (lex smallest) root
    } else {
      // Pure cycle: use lex smallest node
      root = [...nodes].sort()[0];
    }

    // Check for cycle in this component
    const visited = new Set();
    const recStack = new Set();
    let hasCycle = false;

    for (const n of nodes) {
      if (!visited.has(n)) {
        if (detectCycle(n, children, visited, recStack)) {
          hasCycle = true;
          break;
        }
      }
    }

    if (hasCycle) {
      hierarchies.push({ root, tree: {}, has_cycle: true });
    } else {
      const tree = { [root]: buildTree(root, children) };
      const depth = calcDepth(root, children);
      hierarchies.push({ root, tree, depth });
    }
  }

  // Sort hierarchies by root label for consistent ordering
  hierarchies.sort((a, b) => a.root.localeCompare(b.root));

  return hierarchies;
}

function buildSummary(hierarchies) {
  const nonCyclic = hierarchies.filter((h) => !h.has_cycle);
  const cyclic = hierarchies.filter((h) => h.has_cycle);

  let largest_tree_root = "";
  let maxDepth = -1;

  for (const h of nonCyclic) {
    if (
      h.depth > maxDepth ||
      (h.depth === maxDepth && h.root < largest_tree_root)
    ) {
      maxDepth = h.depth;
      largest_tree_root = h.root;
    }
  }

  return {
    total_trees: nonCyclic.length,
    total_cycles: cyclic.length,
    largest_tree_root,
  };
}

app.post("/bfhl", (req, res) => {
  try {
    const { data } = req.body;

    if (!Array.isArray(data)) {
      return res.status(400).json({ error: "data must be an array" });
    }

    const { valid_edges, invalid_entries, duplicate_edges } =
      parseAndValidate(data);

    const hierarchies = processHierarchies(valid_edges);
    const summary = buildSummary(hierarchies);

    return res.json({
      user_id: USER_ID,
      email_id: EMAIL_ID,
      college_roll_number: COLLEGE_ROLL_NUMBER,
      hierarchies,
      invalid_entries,
      duplicate_edges,
      summary,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// Serve frontend for all other routes
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
