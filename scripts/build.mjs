import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import {
  KERNTAKEN,
  MANIFEST,
  SITE_BASE_URL,
  SITE_META,
} from '../src/shared/manifest.js';
import { FAVICON_DATA_URI } from '../src/shared/logo-svg.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const VALID_IDENT_NAME_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
let cachedAstToolchain = null;

function fallbackGetVisitorKeys(node) {
  return Object.keys(node).filter(
    (k) =>
      k !== 'type' &&
      k !== 'parent' &&
      k !== 'loc' &&
      k !== 'range' &&
      k !== 'start' &&
      k !== 'end',
  );
}

function tryLoadToolchainFromRequire(req) {
  try {
    const espree = req('espree');
    const eslintScope = req('eslint-scope');
    if (
      !espree ||
      typeof espree.parse !== 'function' ||
      !eslintScope ||
      typeof eslintScope.analyze !== 'function'
    ) {
      return null;
    }
    let visitorKeys = espree.VisitorKeys;
    let getVisitorKeys = fallbackGetVisitorKeys;
    try {
      const evk = req('eslint-visitor-keys');
      if (evk?.KEYS) visitorKeys = evk.KEYS;
      if (typeof evk?.getKeys === 'function') getVisitorKeys = evk.getKeys;
    } catch {
      // Optional; espree.VisitorKeys provides identical ESTree keys.
    }
    return { espree, eslintScope, visitorKeys, getVisitorKeys };
  } catch {
    return null;
  }
}

function tryLoadFromEslintPkg(pkgPath) {
  if (!pkgPath || !fs.existsSync(pkgPath)) return null;
  try {
    return tryLoadToolchainFromRequire(createRequire(pkgPath));
  } catch {
    return null;
  }
}

function findEslintPkgFromBinary(binPath) {
  if (!binPath || !fs.existsSync(binPath)) return null;
  let resolved;
  try {
    resolved = fs.realpathSync(binPath);
  } catch {
    return null;
  }
  let dir = path.dirname(resolved);
  for (let depth = 0; depth <= 5; depth += 1) {
    const candidate = path.join(dir, 'package.json');
    if (fs.existsSync(candidate)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(candidate, 'utf8'));
        if (pkg && pkg.name === 'eslint') return candidate;
      } catch {
        // Keep walking up
      }
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

function loadAstToolchain() {
  if (cachedAstToolchain) return cachedAstToolchain;

  // Stage 1: Local project (direct espree/eslint-scope or local eslint/package.json)
  const localReq = createRequire(import.meta.url);
  const directLocal = tryLoadToolchainFromRequire(localReq);
  if (directLocal) {
    cachedAstToolchain = directLocal;
    return cachedAstToolchain;
  }
  try {
    const localEslintPkg = localReq.resolve('eslint/package.json');
    const fromLocalEslint = tryLoadFromEslintPkg(localEslintPkg);
    if (fromLocalEslint) {
      cachedAstToolchain = fromLocalEslint;
      return cachedAstToolchain;
    }
  } catch {
    // Continue to Stage 2
  }

  // Stage 2: Sibling global lib/node_modules relative to process.execPath (+ Windows %APPDATA%)
  const execDir = path.dirname(process.execPath);
  const siblingCandidates = [
    path.resolve(execDir, '..', 'lib', 'node_modules', 'eslint', 'package.json'),
    path.resolve(execDir, 'node_modules', 'eslint', 'package.json'),
  ];
  if (process.env.APPDATA) {
    siblingCandidates.push(
      path.join(process.env.APPDATA, 'npm', 'node_modules', 'eslint', 'package.json'),
    );
  }
  for (const pkgPath of siblingCandidates) {
    const loaded = tryLoadFromEslintPkg(pkgPath);
    if (loaded) {
      cachedAstToolchain = loaded;
      return cachedAstToolchain;
    }
  }

  // Stage 3: NODE_PATH entries (eslint/package.json or direct packages)
  if (process.env.NODE_PATH) {
    const entries = process.env.NODE_PATH.split(path.delimiter).filter(Boolean);
    for (const dir of entries) {
      const fromEslint = tryLoadFromEslintPkg(path.resolve(dir, 'eslint', 'package.json'));
      if (fromEslint) {
        cachedAstToolchain = fromEslint;
        return cachedAstToolchain;
      }
      try {
        const dirReq = createRequire(path.resolve(dir, '_anchor.js'));
        const directNodePath = tryLoadToolchainFromRequire(dirReq);
        if (directNodePath) {
          cachedAstToolchain = directNodePath;
          return cachedAstToolchain;
        }
        const directEspreePath = path.resolve(dir, 'espree');
        const directScopePath = path.resolve(dir, 'eslint-scope');
        if (fs.existsSync(directEspreePath) && fs.existsSync(directScopePath)) {
          const espree = dirReq(directEspreePath);
          const eslintScope = dirReq(directScopePath);
          if (
            espree &&
            typeof espree.parse === 'function' &&
            eslintScope &&
            typeof eslintScope.analyze === 'function'
          ) {
            let visitorKeys = espree.VisitorKeys;
            let getVisitorKeys = fallbackGetVisitorKeys;
            const directEvkPath = path.resolve(dir, 'eslint-visitor-keys');
            if (fs.existsSync(directEvkPath)) {
              try {
                const evk = dirReq(directEvkPath);
                if (evk?.KEYS) visitorKeys = evk.KEYS;
                if (typeof evk?.getKeys === 'function') getVisitorKeys = evk.getKeys;
              } catch {
                // Fall back to espree.VisitorKeys
              }
            }
            cachedAstToolchain = { espree, eslintScope, visitorKeys, getVisitorKeys };
            return cachedAstToolchain;
          }
        }
      } catch {
        // Continue scanning NODE_PATH
      }
    }
  }

  // Stage 4: PATH scan for eslint binary via realpathSync walking up <= 5 parent directories
  if (process.env.PATH) {
    const binNames = process.platform === 'win32' ? ['eslint.cmd', 'eslint'] : ['eslint'];
    const pathDirs = process.env.PATH.split(path.delimiter).filter(Boolean);
    for (const dir of pathDirs) {
      for (const binName of binNames) {
        const pkgPath = findEslintPkgFromBinary(path.join(dir, binName));
        const loaded = tryLoadFromEslintPkg(pkgPath);
        if (loaded) {
          cachedAstToolchain = loaded;
          return cachedAstToolchain;
        }
      }
    }
  }

  // Stage 5: Standard Unix global roots
  const unixRoots = [
    '/usr/local/lib/node_modules/eslint/package.json',
    '/usr/lib/node_modules/eslint/package.json',
  ];
  for (const pkgPath of unixRoots) {
    const loaded = tryLoadFromEslintPkg(pkgPath);
    if (loaded) {
      cachedAstToolchain = loaded;
      return cachedAstToolchain;
    }
  }

  throw new Error(
    'Unable to resolve espree + eslint-scope AST toolchain. Install ESLint globally (npm install -g eslint), install espree & eslint-scope locally, or set NODE_PATH.',
  );
}

function getModuleExportName(node) {
  return node.type === 'Identifier' ? node.name : String(node.value);
}

function formatMemberAccess(ns, prop) {
  if (VALID_IDENT_NAME_RE.test(prop) && prop !== '__proto__') {
    return `${ns}.${prop}`;
  }
  return `${ns}[${JSON.stringify(prop)}]`;
}

function buildGetterStatement(exportName, expr) {
  return `Object.defineProperty(__exp, ${JSON.stringify(exportName)}, { enumerable: true, configurable: true, get: function () { return ${expr}; } });`;
}

function collectPatternNames(pattern, out) {
  if (!pattern) return;
  switch (pattern.type) {
    case 'Identifier':
      out.push(pattern.name);
      break;
    case 'AssignmentPattern':
      collectPatternNames(pattern.left, out);
      break;
    case 'RestElement':
      collectPatternNames(pattern.argument, out);
      break;
    case 'ArrayPattern':
      for (const elem of pattern.elements) {
        if (elem) collectPatternNames(elem, out);
      }
      break;
    case 'ObjectPattern':
      for (const prop of pattern.properties) {
        if (prop.type === 'RestElement') {
          collectPatternNames(prop.argument, out);
        } else if (prop.type === 'Property') {
          collectPatternNames(prop.value, out);
        }
      }
      break;
    default:
      break;
  }
}

function findTokenIndexAt(tokens, offset) {
  let lo = 0;
  let hi = tokens.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    const start = tokens[mid].range[0];
    if (start === offset) return mid;
    if (start < offset) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}

function isInsideReplacedSpans(offset, spans) {
  for (let i = 0; i < spans.length; i += 1) {
    if (offset >= spans[i].start && offset < spans[i].end) return true;
  }
  return false;
}

function findEnclosingExpressionStatement(node, parentMap) {
  let cur = parentMap.get(node);
  while (cur) {
    if (cur.type === 'ExpressionStatement') return cur;
    if (
      cur.type === 'Program' ||
      cur.type === 'BlockStatement' ||
      cur.type === 'StaticBlock' ||
      cur.type === 'ArrowFunctionExpression' ||
      cur.type === 'FunctionExpression' ||
      cur.type === 'FunctionDeclaration' ||
      cur.type === 'ClassExpression' ||
      cur.type === 'ClassDeclaration' ||
      cur.type.endsWith('Statement') ||
      cur.type.endsWith('Declaration')
    ) {
      return null;
    }
    cur = parentMap.get(cur);
  }
  return null;
}

export function transformEsmModule(code, resolveImport) {
  const { espree, eslintScope, visitorKeys, getVisitorKeys } = loadAstToolchain();
  const ast = espree.parse(code, {
    ecmaVersion: 'latest',
    sourceType: 'module',
    range: true,
    loc: true,
    tokens: true,
  });

  const scopeManager = eslintScope.analyze(ast, {
    ecmaVersion: espree.latestEcmaVersion,
    sourceType: 'module',
    childVisitorKeys: visitorKeys,
    fallback: getVisitorKeys,
  });

  const parentMap = new WeakMap();
  const stmtListInfo = new WeakMap();

  function recordStmtList(list) {
    if (!Array.isArray(list)) return;
    for (let i = 0; i < list.length; i += 1) {
      const stmt = list[i];
      if (stmt && typeof stmt === 'object') {
        stmtListInfo.set(stmt, { list, index: i });
      }
    }
  }

  function walkAst(node, parent) {
    if (!node || typeof node !== 'object' || typeof node.type !== 'string') return;
    if (parent) parentMap.set(node, parent);

    // Record ONLY true StatementLists (never If/While/For*/DoWhile/Labeled statements)
    if (
      node.type === 'Program' ||
      node.type === 'BlockStatement' ||
      node.type === 'StaticBlock'
    ) {
      recordStmtList(node.body);
    } else if (node.type === 'SwitchCase') {
      recordStmtList(node.consequent);
    }

    const keys = visitorKeys[node.type] || getVisitorKeys(node);
    for (let i = 0; i < keys.length; i += 1) {
      const child = node[keys[i]];
      if (!child) continue;
      if (Array.isArray(child)) {
        for (let j = 0; j < child.length; j += 1) {
          walkAst(child[j], node);
        }
      } else if (typeof child === 'object' && typeof child.type === 'string') {
        walkAst(child, node);
      }
    }
  }

  walkAst(ast, null);

  const usedNames = new Set();
  for (const scope of scopeManager.scopes) {
    for (const variable of scope.variables) usedNames.add(variable.name);
    for (const ref of scope.references) usedNames.add(ref.identifier.name);
  }

  let impCounter = 0;
  let reCounter = 0;
  function nextTemp(prefix) {
    if (prefix === '__imp_') {
      do {
        impCounter += 1;
      } while (usedNames.has(`__imp_${impCounter}`));
      const name = `__imp_${impCounter}`;
      usedNames.add(name);
      return name;
    }
    do {
      reCounter += 1;
    } while (usedNames.has(`__re_${reCounter}`));
    const name = `__re_${reCounter}`;
    usedNames.add(name);
    return name;
  }

  const localGetters = [];
  const hoistedDeps = [];
  const starCopies = [];
  const liveBindings = new Map();
  const edits = [];
  const replacedSpans = [];
  const replacedStmts = new WeakSet();
  const appendedSemiStmts = new WeakSet();

  function replaceStatementWithSemi(stmt) {
    const start = stmt.range[0];
    const end = stmt.range[1];
    edits.push({ start, end, text: ';' });
    replacedSpans.push({ start, end });
    replacedStmts.add(stmt);
  }

  for (let i = 0; i < ast.body.length; i += 1) {
    const stmt = ast.body[i];

    if (stmt.type === 'ImportDeclaration') {
      const resolved = resolveImport(stmt.source.value);
      const specs = stmt.specifiers;
      if (specs.length === 0) {
        hoistedDeps.push(`__req(${JSON.stringify(resolved)});`);
      } else if (specs.length === 1 && specs[0].type === 'ImportNamespaceSpecifier') {
        hoistedDeps.push(`const ${specs[0].local.name} = __req(${JSON.stringify(resolved)});`);
      } else {
        const tmp = nextTemp('__imp_');
        hoistedDeps.push(`const ${tmp} = __req(${JSON.stringify(resolved)});`);
        for (const spec of specs) {
          if (spec.type === 'ImportNamespaceSpecifier') {
            hoistedDeps.push(`const ${spec.local.name} = ${tmp};`);
          } else if (spec.type === 'ImportDefaultSpecifier') {
            liveBindings.set(spec.local.name, { ns: tmp, prop: 'default' });
          } else if (spec.type === 'ImportSpecifier') {
            liveBindings.set(spec.local.name, {
              ns: tmp,
              prop: getModuleExportName(spec.imported),
            });
          }
        }
      }
      replaceStatementWithSemi(stmt);
      continue;
    }

    if (stmt.type === 'ExportAllDeclaration') {
      const resolved = resolveImport(stmt.source.value);
      const tmp = nextTemp('__re_');
      hoistedDeps.push(`const ${tmp} = __req(${JSON.stringify(resolved)});`);
      if (stmt.exported) {
        hoistedDeps.push(buildGetterStatement(getModuleExportName(stmt.exported), tmp));
      } else {
        starCopies.push(
          `for (const __k of Object.keys(${tmp})) { if (__k !== 'default' && !Object.prototype.hasOwnProperty.call(__exp, __k)) { Object.defineProperty(__exp, __k, { enumerable: true, configurable: true, get: function () { return ${tmp}[__k]; } }); } }`,
        );
      }
      replaceStatementWithSemi(stmt);
      continue;
    }

    if (stmt.type === 'ExportNamedDeclaration') {
      if (stmt.source) {
        const resolved = resolveImport(stmt.source.value);
        if (stmt.specifiers.length === 0) {
          hoistedDeps.push(`__req(${JSON.stringify(resolved)});`);
        } else {
          const tmp = nextTemp('__re_');
          hoistedDeps.push(`const ${tmp} = __req(${JSON.stringify(resolved)});`);
          for (const spec of stmt.specifiers) {
            const importedName = getModuleExportName(spec.local);
            const exportedName = getModuleExportName(spec.exported);
            hoistedDeps.push(
              buildGetterStatement(exportedName, formatMemberAccess(tmp, importedName)),
            );
          }
        }
        replaceStatementWithSemi(stmt);
      } else if (stmt.declaration) {
        const decl = stmt.declaration;
        if (decl.type === 'VariableDeclaration') {
          const names = [];
          for (const d of decl.declarations) {
            collectPatternNames(d.id, names);
          }
          for (const name of names) {
            localGetters.push({ exportName: name, expr: name, resolveLive: false });
          }
        } else if (
          (decl.type === 'FunctionDeclaration' || decl.type === 'ClassDeclaration') &&
          decl.id
        ) {
          localGetters.push({ exportName: decl.id.name, expr: decl.id.name, resolveLive: false });
        }
        edits.push({ start: stmt.range[0], end: decl.range[0], text: '' });
      } else {
        for (const spec of stmt.specifiers) {
          localGetters.push({
            exportName: getModuleExportName(spec.exported),
            expr: getModuleExportName(spec.local),
            resolveLive: true,
          });
        }
        replaceStatementWithSemi(stmt);
      }
      continue;
    }

    if (stmt.type === 'ExportDefaultDeclaration') {
      const decl = stmt.declaration;
      if (
        (decl.type === 'FunctionDeclaration' || decl.type === 'ClassDeclaration') &&
        decl.id !== null
      ) {
        localGetters.push({ exportName: 'default', expr: decl.id.name, resolveLive: false });
        edits.push({ start: stmt.range[0], end: decl.range[0], text: '' });
      } else {
        const expTokIdx = findTokenIndexAt(ast.tokens, stmt.range[0]);
        const defaultTok = expTokIdx >= 0 ? ast.tokens[expTokIdx + 1] : null;
        const replaceEnd = defaultTok ? defaultTok.range[1] : decl.range[0];
        edits.push({ start: stmt.range[0], end: replaceEnd, text: '__exp.default =' });

        if (
          (decl.type === 'FunctionDeclaration' || decl.type === 'ClassDeclaration') &&
          decl.id === null
        ) {
          const nextStmt = ast.body[i + 1];
          if (code[stmt.range[1] - 1] !== ';' && nextStmt?.type !== 'EmptyStatement') {
            edits.push({ start: stmt.range[1], end: stmt.range[1], text: ';' });
            appendedSemiStmts.add(stmt);
          }
        }
      }
    }
  }

  const moduleScope =
    scopeManager.scopes.find((s) => s.type === 'module') || scopeManager.globalScope;

  if (liveBindings.size > 0 && moduleScope) {
    const seenOffsets = new Set();
    for (const variable of moduleScope.variables) {
      const binding = liveBindings.get(variable.name);
      if (!binding) continue;
      const memberExpr = formatMemberAccess(binding.ns, binding.prop);

      for (const ref of variable.references) {
        const id = ref.identifier;
        if (!id || !id.range) continue;
        const start = id.range[0];
        const end = id.range[1];
        if (seenOffsets.has(start)) continue;
        if (isInsideReplacedSpans(start, replacedSpans)) continue;

        const parent = parentMap.get(id);
        if (!parent || parent.type === 'ExportSpecifier') continue;
        seenOffsets.add(start);

        if (parent.type === 'Property' && parent.shorthand && parent.value === id) {
          edits.push({ start, end, text: `${id.name}: ${memberExpr}` });
          continue;
        }

        if (parent.type === 'AssignmentPattern' && parent.left === id) {
          const grandparent = parentMap.get(parent);
          if (
            grandparent &&
            grandparent.type === 'Property' &&
            grandparent.shorthand &&
            grandparent.value === parent
          ) {
            edits.push({ start, end, text: `${id.name}: ${memberExpr}` });
            continue;
          }
        }

        const isDirectCall =
          (parent.type === 'CallExpression' && parent.callee === id) ||
          (parent.type === 'TaggedTemplateExpression' && parent.tag === id);

        if (isDirectCall) {
          const exprStmt = findEnclosingExpressionStatement(id, parentMap);
          let needsLeadingSemi = false;
          if (exprStmt && exprStmt.range[0] === start) {
            const info = stmtListInfo.get(exprStmt);
            if (info && info.index > 0) {
              const prevStmt = info.list[info.index - 1];
              const prevEndedWithSemi =
                replacedStmts.has(prevStmt) ||
                appendedSemiStmts.has(prevStmt) ||
                code[prevStmt.range[1] - 1] === ';';
              needsLeadingSemi = !prevEndedWithSemi;
            }
          }
          edits.push({
            start,
            end,
            text: `${needsLeadingSemi ? ';' : ''}(0, ${memberExpr})`,
          });
          continue;
        }

        edits.push({ start, end, text: memberExpr });
      }
    }
  }

  edits.sort((a, b) => a.start - b.start || a.end - b.end);

  let transformed = '';
  let lastOffset = 0;
  for (const rep of edits) {
    if (rep.start < lastOffset) continue;
    transformed += code.slice(lastOffset, rep.start) + rep.text;
    lastOffset = rep.end;
  }
  transformed += code.slice(lastOffset);

  const headerLines = [];
  for (const { exportName, expr, resolveLive } of localGetters) {
    const resolvedExpr =
      resolveLive && liveBindings.has(expr)
        ? formatMemberAccess(liveBindings.get(expr).ns, liveBindings.get(expr).prop)
        : expr;
    headerLines.push(buildGetterStatement(exportName, resolvedExpr));
  }
  for (const depLine of hoistedDeps) {
    headerLines.push(depLine);
  }
  for (const starLine of starCopies) {
    headerLines.push(starLine);
  }

  return headerLines.length > 0 ? `${headerLines.join('\n')}\n${transformed}` : transformed;
}

export function escapeForInlineScript(jsCode) {
  return String(jsCode)
    .replace(/<\/(script)/gi, '<\\/$1')
    .replace(/<!--/g, '<\\x21--');
}

function toPosix(filePath) {
  return filePath.split(path.sep).join('/');
}

function resolveCanonicalModuleId(fromModuleId, specifier) {
  if (!specifier.startsWith('./') && !specifier.startsWith('../')) {
    throw new Error(
      `Browser bundle cannot import bare/external specifier "${specifier}" from "${fromModuleId}"`,
    );
  }
  const baseDir = fromModuleId === '__entry__' ? '.' : path.posix.dirname(fromModuleId);
  return path.posix.normalize(path.posix.join(baseDir, specifier));
}

function bundleGraph(
  entryCode,
  virtualModules = new Map(),
  rootDir = REPO_ROOT,
  transformCache = null,
) {
  const collected = new Map();
  const queue = [{ id: '__entry__', code: entryCode }];

  while (queue.length > 0) {
    const current = queue.shift();
    if (collected.has(current.id)) continue;

    let rawCode = current.code;
    if (rawCode === null) {
      if (virtualModules.has(current.id)) {
        rawCode = virtualModules.get(current.id);
      } else {
        const absPath = path.resolve(rootDir, current.id);
        rawCode = fs.readFileSync(absPath, 'utf8');
      }
    }

    const cacheKey = transformCache ? `${current.id}\0${rawCode}` : null;
    let cached = cacheKey ? transformCache.get(cacheKey) : null;
    if (!cached) {
      const deps = [];
      const transformed = transformEsmModule(rawCode, (specifier) => {
        const targetId = resolveCanonicalModuleId(current.id, specifier);
        deps.push(targetId);
        return targetId;
      });
      cached = { transformed, deps };
      if (cacheKey) transformCache.set(cacheKey, cached);
    }

    collected.set(current.id, cached.transformed);
    for (const depId of cached.deps) {
      if (!collected.has(depId)) {
        queue.push({ id: depId, code: null });
      }
    }
  }

  const sortedIds = [...collected.keys()].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const moduleEntries = sortedIds
    .map(
      (id) =>
        `  ${JSON.stringify(id)}: function (__exp, __req) {\n${collected.get(id)}\n  }`,
    )
    .join(',\n');

  return `(function () {\n'use strict';\nconst __modules = {\n${moduleEntries}\n};\nconst __cache = Object.create(null);\nfunction __require(id) {\n  if (Object.prototype.hasOwnProperty.call(__cache, id)) return __cache[id];\n  const factory = __modules[id];\n  if (!factory) throw new Error('Module not found in bundle: ' + id);\n  const exp = Object.create(null);\n  __cache[id] = exp;\n  factory(exp, __require);\n  return exp;\n}\n__require('__entry__');\n})();\n`;
}

function buildVirtualSingleManifest(item) {
  const kt = KERNTAKEN[item.kerntaak];
  return `export const SITE_BASE_URL = ${JSON.stringify(SITE_BASE_URL)};
export const SITE_META = Object.freeze(${JSON.stringify(SITE_META)});
export const KERNTAKEN = Object.freeze({ ${JSON.stringify(item.kerntaak)}: Object.freeze(${JSON.stringify(kt)}) });
export const MANIFEST = Object.freeze([Object.freeze(${JSON.stringify(item)})]);
export const GAME_BY_ID = Object.freeze({ ${JSON.stringify(item.id)}: MANIFEST[0] });
export function getManifestById(id) {
  const key = String(id ?? '').trim().toLowerCase();
  return key === MANIFEST[0].id ? MANIFEST[0] : null;
}
export function getManifestBySlug(slug) {
  const key = String(slug ?? '').trim().toLowerCase().replace(/\\.html$/, '');
  return key === MANIFEST[0].slug ? MANIFEST[0] : null;
}
export function getManifestByKerntaak(kerntaak) {
  const key = String(kerntaak ?? '').trim().toUpperCase();
  if (!key || key === 'ALL' || key === MANIFEST[0].kerntaak) return [MANIFEST[0]];
  return [];
}
export function getEmbedUrl(target) {
  const key = String(target ?? '').trim().toLowerCase();
  if (key === MANIFEST[0].id || key === MANIFEST[0].slug || key === MANIFEST[0].filename) {
    return SITE_BASE_URL + MANIFEST[0].filename + '?embed=true';
  }
  throw new Error('Unknown embed target: ' + target);
}
`;
}

function buildStandaloneEntry(item, hasRealGame) {
  const realImport = hasRealGame
    ? `import * as realGame from './src/games/${item.id}.js';\nregisterGameModule(realGame.GAME_ID, realGame);\n`
    : '';
  return `import { getManifestById } from './src/shared/manifest.js';
import { getGameModule, registerGameModule } from './src/shared/game-registry.js';
import { mountGameShell } from './src/shared/shell.js';
${realImport}
const rootEl = document.getElementById('wp-app');
const manifestItem = getManifestById(${JSON.stringify(item.id)});
mountGameShell({
  rootEl,
  manifestItem,
  gameModule: getGameModule(manifestItem.id),
  backAction: null,
});
`;
}

function buildPortalEntry(existingGameIds, hasCustomPortal) {
  const gameImports = existingGameIds
    .map(
      (id, idx) =>
        `import * as __game_${idx} from './src/games/${id}.js';\nregisterGameModule(__game_${idx}.GAME_ID, __game_${idx});`,
    )
    .join('\n');

  if (hasCustomPortal) {
    return `import { MANIFEST, SITE_META } from './src/shared/manifest.js';
import { getGameModule, registerGameModule } from './src/shared/game-registry.js';
import { applyEmbedMode, mountGameShell } from './src/shared/shell.js';
import { mountPortal } from './src/portal/portal.js';
${gameImports}
applyEmbedMode(document);
mountPortal({
  rootEl: document.getElementById('wp-app'),
  manifest: MANIFEST,
  siteMeta: SITE_META,
  getGameModule,
  mountGameShell,
});
`;
  }

  return `import { MANIFEST, SITE_META, getManifestByKerntaak } from './src/shared/manifest.js';
import { renderWestpoortLogo } from './src/shared/logo-svg.js';
import { createAudioEngine } from './src/shared/audio.js';
import { applyEmbedMode, createStorage, escapeHtml, mountGameShell } from './src/shared/shell.js';
import { getGameModule, registerGameModule } from './src/shared/game-registry.js';
${gameImports}

const rootEl = document.getElementById('wp-app');
const store = createStorage();
const audio = createAudioEngine({
  initialMuted: store.read().muted,
  onMuteChange: (muted) => store.setMuted(muted),
});
let activeFilter = 'ALL';
let activeShell = null;

function renderHub() {
  applyEmbedMode(document);
  if (activeShell && typeof activeShell.destroy === 'function') {
    activeShell.destroy();
    activeShell = null;
  }

  const summary = store.getSummary(MANIFEST);
  const visibleItems = getManifestByKerntaak(activeFilter);
  const b1Count = getManifestByKerntaak('B1-K1').length;
  const p2Count = getManifestByKerntaak('P2-K1').length;

  rootEl.innerHTML = \`
    <div class="wp-app">
      <header class="wp-header" data-wp-role="header">
        <div class="wp-header-inner">
          <div class="wp-header-brand">
            \${renderWestpoortLogo({ variant: 'header', className: 'wp-logo-svg' })}
            <div class="wp-header-title-wrap">
              <div class="wp-header-code-row">
                <span class="wp-code-badge">Crebonr. \${escapeHtml(SITE_META.creboDossier)}</span>
                <span class="wp-level-chip">P1 \${escapeHtml(SITE_META.creboP1)} · P2 \${escapeHtml(SITE_META.creboP2)}</span>
              </div>
              <p class="wp-header-title">\${escapeHtml(SITE_META.title)}</p>
            </div>
          </div>
          <div class="wp-header-actions">
            <button type="button" class="wp-btn wp-btn-ghost wp-btn-sm" data-wp-role="mute-btn" aria-pressed="\${audio.isMuted() ? 'true' : 'false'}">\${audio.isMuted() ? 'Geluid uit' : 'Geluid aan'}</button>
          </div>
        </div>
      </header>

      <main class="wp-main">
        <div class="wp-hub" data-wp-role="portal-hub">
          <section class="wp-hub-hero" aria-label="Voortgangsoverzicht">
            <div>
              <h1>KD Timmeren 2022 — Werkproces Oefengames</h1>
              <p>Oefen alle 13 werkprocessen van het Kwalificatiedossier Timmeren (Basisdeel B1-K1 &amp; Profieldeel Allround P2-K1). Behaal minimaal 80% voor een officieel MBO College Westpoort A4-certificaat.</p>
            </div>
            <div class="wp-hub-stats">
              <div class="wp-hub-stat-box">
                <span class="wp-hub-stat-num">\${summary.passed} / \${summary.total}</span>
                <span class="wp-hub-stat-label">Behaald (≥ 80%)</span>
              </div>
              <div class="wp-hub-stat-box">
                <span class="wp-hub-stat-num">\${summary.percent}%</span>
                <span class="wp-hub-stat-label">Voortgang</span>
              </div>
              <div class="wp-hub-stat-box">
                <span class="wp-hub-stat-num">\${summary.averageBestScore}%</span>
                <span class="wp-hub-stat-label">Gem. hoogste score</span>
              </div>
            </div>
          </section>

          <nav class="wp-filter-bar" aria-label="Filter op kerntaak">
            <button type="button" class="wp-filter-tab\${activeFilter === 'ALL' ? ' is-active' : ''}" data-wp-role="filter-all" aria-pressed="\${activeFilter === 'ALL' ? 'true' : 'false'}">Alle (\${MANIFEST.length})</button>
            <button type="button" class="wp-filter-tab\${activeFilter === 'B1-K1' ? ' is-active' : ''}" data-wp-role="filter-b1" aria-pressed="\${activeFilter === 'B1-K1' ? 'true' : 'false'}">Basisdeel B1-K1 (\${b1Count})</button>
            <button type="button" class="wp-filter-tab\${activeFilter === 'P2-K1' ? ' is-active' : ''}" data-wp-role="filter-p2" aria-pressed="\${activeFilter === 'P2-K1' ? 'true' : 'false'}">Profieldeel P2-K1 (\${p2Count})</button>
          </nav>

          <section class="wp-hub-grid" aria-label="Overzicht werkprocessen">
            \${visibleItems
              .map((item) => {
                const prog = store.getGameProgress(item.id);
                const statusBadge = prog && prog.passed
                  ? \`<span class="wp-norm-tag">Geslaagd · \${prog.bestScore}%</span>\`
                  : prog
                    ? \`<span class="wp-level-chip">Hoogste: \${prog.bestScore}%</span>\`
                    : \`<span class="wp-level-chip">\${item.estimatedMinutes} min</span>\`;
                const levelCls = item.level === 'Niv. 3' ? 'wp-level-chip is-niv3' : 'wp-level-chip';
                return \`
                  <article class="wp-game-card" data-wp-game-card="\${escapeHtml(item.id)}">
                    <div class="wp-game-card-head">
                      <span class="wp-code-badge">\${escapeHtml(item.code)}</span>
                      <span class="\${levelCls}">\${escapeHtml(item.level)}</span>
                    </div>
                    <h2 class="wp-game-card-title">\${escapeHtml(item.title)}</h2>
                    <p class="wp-game-card-sub">\${escapeHtml(item.gameTitle)}</p>
                    <p class="wp-game-card-desc">\${escapeHtml(item.summary)}</p>
                    <div class="wp-game-card-norms">
                      \${item.norms.map((n) => \`<span class="wp-norm-tag">\${escapeHtml(n)}</span>\`).join('')}
                      \${statusBadge}
                    </div>
                    <button type="button" class="wp-btn wp-btn-primary" data-launch-game="\${escapeHtml(item.id)}">Start oefening</button>
                  </article>\`;
              })
              .join('')}
          </section>
        </div>
      </main>

      <footer class="wp-footer wp-hide-embed">
        \${escapeHtml(SITE_META.school)} (\${escapeHtml(SITE_META.institution)}) · \${escapeHtml(SITE_META.department)} · KD Timmeren 2022 (Crebonr. \${escapeHtml(SITE_META.creboDossier)})
      </footer>
    </div>
  \`;

  const muteBtn = rootEl.querySelector('[data-wp-role="mute-btn"]');
  muteBtn.addEventListener('click', () => {
    audio.toggleMute();
    muteBtn.setAttribute('aria-pressed', String(audio.isMuted()));
    muteBtn.textContent = audio.isMuted() ? 'Geluid uit' : 'Geluid aan';
  });

  rootEl.querySelector('[data-wp-role="filter-all"]').addEventListener('click', () => {
    activeFilter = 'ALL';
    renderHub();
  });
  rootEl.querySelector('[data-wp-role="filter-b1"]').addEventListener('click', () => {
    activeFilter = 'B1-K1';
    renderHub();
  });
  rootEl.querySelector('[data-wp-role="filter-p2"]').addEventListener('click', () => {
    activeFilter = 'P2-K1';
    renderHub();
  });

  rootEl.querySelectorAll('[data-launch-game]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-launch-game');
      const item = MANIFEST.find((m) => m.id === id);
      if (!item) return;
      activeShell = mountGameShell({
        rootEl,
        manifestItem: item,
        gameModule: getGameModule(item.id),
        storage: store,
        audio,
        backAction: {
          label: '← Overzicht',
          roleAttr: 'back-to-hub',
          onClick: () => renderHub(),
        },
      });
    });
  });
}

renderHub();
`;
}

function escapeHtmlAttr(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHtmlDocument({ title, css, bundleJs }) {
  const safeJs = escapeForInlineScript(bundleJs);
  return `<!DOCTYPE html>
<html lang="nl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtmlAttr(title)}</title>
  <link rel="icon" type="image/svg+xml" href="${FAVICON_DATA_URI}">
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    if (typeof tailwind !== 'undefined') {
      tailwind.config = {
        corePlugins: { preflight: false },
        theme: {
          extend: {
            colors: {
              'wp-red': '#ED1A3B',
              'wp-red-hover': '#C81430',
              'wp-dark': '#1B1918',
              'wp-bg': '#F4F5F7',
              'wp-surface': '#FFFFFF'
            }
          }
        }
      };
    }
  </script>
  <style id="wp-design-system">
${css}
  </style>
</head>
<body>
  <script>
    (function () {
      var isEmbed = false;
      try {
        var params = new URLSearchParams(window.location.search || '');
        params.forEach(function (value, key) {
          if (String(key).trim().toLowerCase() === 'embed') {
            var val = String(value || '').trim().toLowerCase();
            if (val === 'true' || val === '1') isEmbed = true;
          }
        });
      } catch (_e) {}
      if (!isEmbed) {
        try {
          if (window.self !== window.top) isEmbed = true;
        } catch (_e) {
          isEmbed = true;
        }
      }
      if (isEmbed && document.body) {
        document.body.classList.add('is-embed');
        document.documentElement.dataset.wpEmbed = 'true';
      }
    })();
  </script>
  <div id="wp-app"></div>
  <noscript>
    <div style="max-width:640px;margin:32px auto;padding:20px;background:#FFFFFF;border:2px solid #ED1A3B;border-radius:12px;font-family:sans-serif;color:#1B1918;">
      <strong>JavaScript vereist:</strong> Schakel JavaScript in om deze interactieve MBO College Westpoort oefengame te gebruiken.
    </div>
  </noscript>
  <script>
${safeJs}
  </script>
</body>
</html>
`;
}

export function validateHtmlOutput(html, meta, manifest = MANIFEST) {
  const label = meta?.filename || meta?.id || 'output.html';

  // 1. Document structure & inline assets
  const requiredTokens = [
    '<!DOCTYPE html>',
    '<html lang="nl">',
    '<meta charset="UTF-8">',
    'name="viewport"',
    'data:image/svg+xml',
    '<style id="wp-design-system">',
    'id="wp-app"',
    '#ED1A3B',
    '@media print',
    '#wp-cert-printable',
  ];
  for (const token of requiredTokens) {
    if (!html.includes(token)) {
      throw new Error(`[${label}] Missing required HTML token: ${token}`);
    }
  }

  // 2. Valid JS syntax in ALL inline <script> tags
  const scriptTagRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let inlineCount = 0;
  let match = scriptTagRegex.exec(html);
  while (match !== null) {
    const attrs = match[1] || '';
    const body = match[2] || '';
    const srcMatch = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(attrs);
    if (srcMatch) {
      // 4a. Only Tailwind CDN is permitted as external script
      if (srcMatch[1] !== 'https://cdn.tailwindcss.com') {
        throw new Error(`[${label}] Disallowed external script src: ${srcMatch[1]}`);
      }
    } else {
      inlineCount += 1;
      try {
        new vm.Script(body, { filename: `${label}#script-${inlineCount}` });
      } catch (err) {
        throw new Error(`[${label}] Invalid JS syntax in inline <script #${inlineCount}>: ${err.message}`);
      }
    }
    match = scriptTagRegex.exec(html);
  }
  if (inlineCount === 0) {
    throw new Error(`[${label}] Expected inline bundle <script> tag`);
  }

  // 3. Zero <img> tags
  if (/<img\b/i.test(html)) {
    throw new Error(`[${label}] Disallowed <img> tag detected (must be 100% inline SVG)`);
  }

  // 4b. Zero local relative <link> stylesheets
  const linkTagRegex = /<link\b([^>]*)>/gi;
  let linkMatch = linkTagRegex.exec(html);
  while (linkMatch !== null) {
    const attrs = linkMatch[1] || '';
    const relMatch = /\brel\s*=\s*["']([^"']+)["']/i.exec(attrs);
    const hrefMatch = /\bhref\s*=\s*["']([^"']+)["']/i.exec(attrs);
    const rel = (relMatch?.[1] || '').toLowerCase();
    const href = hrefMatch?.[1] || '';
    if (rel !== 'icon' || !href.startsWith('data:image/svg+xml')) {
      throw new Error(`[${label}] Disallowed <link> tag: rel="${rel}" href="${href}"`);
    }
    linkMatch = linkTagRegex.exec(html);
  }

  // 5. Inline <svg & embed hooks
  for (const hook of ['<svg', 'is-embed', 'embed', 'window.self !== window.top']) {
    if (!html.includes(hook)) {
      throw new Error(`[${label}] Missing required inline SVG / embed hook: ${hook}`);
    }
  }

  // 6. Strict locked standalone isolation
  if (meta && meta.locked) {
    const forbidden = ['index.html', 'back-to-hub', 'portal-hub'];
    for (const bad of forbidden) {
      if (html.includes(bad)) {
        throw new Error(`[${label}] Locked standalone isolation violation: found "${bad}"`);
      }
    }
    if (/<a\b[^>]*\bhref\s*=\s*["'][^"']*\.html/i.test(html)) {
      throw new Error(`[${label}] Locked standalone isolation violation: found <a href="...html">`);
    }
    for (const other of manifest) {
      if (other.id !== meta.id && html.includes(other.filename)) {
        throw new Error(
          `[${label}] Locked standalone isolation violation: leaked sibling filename "${other.filename}"`,
        );
      }
    }
    if (!html.includes(meta.code) || !html.includes(meta.id)) {
      throw new Error(`[${label}] Locked standalone missing own code/id (${meta.code} / ${meta.id})`);
    }
  } else {
    // 7. Portal completeness
    for (const hook of ['portal-hub', 'back-to-hub', 'filter-all', 'filter-b1', 'filter-p2']) {
      if (!html.includes(hook)) {
        throw new Error(`[${label}] Portal missing required hook: ${hook}`);
      }
    }
    for (const item of manifest) {
      if (!html.includes(item.id) || !html.includes(item.code)) {
        throw new Error(`[${label}] Portal missing game entry: ${item.id} (${item.code})`);
      }
    }
  }

  return true;
}

export function buildAll({ rootDir = REPO_ROOT, silent = false } = {}) {
  const cssPath = path.resolve(rootDir, 'src/shared/design-system.css');
  const css = fs.readFileSync(cssPath, 'utf8').trim();

  const existingGameIds = MANIFEST.filter((item) =>
    fs.existsSync(path.resolve(rootDir, 'src/games', `${item.id}.js`)),
  ).map((item) => item.id);

  const hasCustomPortal = fs.existsSync(path.resolve(rootDir, 'src/portal/portal.js'));

  const outputs = [];
  const transformCache = new Map();

  // 1. Compile all 13 locked standalone HTML deliverables
  for (const item of MANIFEST) {
    const hasRealGame = existingGameIds.includes(item.id);
    const virtualModules = new Map([
      ['src/shared/manifest.js', buildVirtualSingleManifest(item)],
    ]);
    const entryCode = buildStandaloneEntry(item, hasRealGame);
    const bundleJs = bundleGraph(entryCode, virtualModules, rootDir, transformCache);
    const html = buildHtmlDocument({
      title: `${item.code}: ${item.title} — ${SITE_META.school}`,
      css,
      bundleJs,
    });
    const meta = { locked: true, id: item.id, code: item.code, filename: item.filename };
    validateHtmlOutput(html, meta, MANIFEST);
    const outPath = path.resolve(rootDir, item.filename);
    fs.writeFileSync(outPath, html, 'utf8');
    outputs.push({ filename: item.filename, bytes: Buffer.byteLength(html, 'utf8'), locked: true });
  }

  // 2. Compile combined portal index.html
  const portalEntryCode = buildPortalEntry(existingGameIds, hasCustomPortal);
  const portalBundleJs = bundleGraph(portalEntryCode, new Map(), rootDir, transformCache);
  const portalHtml = buildHtmlDocument({
    title: `${SITE_META.title} — ${SITE_META.school}`,
    css,
    bundleJs: portalBundleJs,
  });
  validateHtmlOutput(portalHtml, { locked: false, id: 'index', filename: 'index.html' }, MANIFEST);
  const portalOutPath = path.resolve(rootDir, 'index.html');
  fs.writeFileSync(portalOutPath, portalHtml, 'utf8');
  outputs.unshift({
    filename: 'index.html',
    bytes: Buffer.byteLength(portalHtml, 'utf8'),
    locked: false,
  });

  if (!silent) {
    console.log(
      `Built & validated ${outputs.length} standalone HTML files (${existingGameIds.length} custom games, ${hasCustomPortal ? 'custom' : 'M1 default'} portal):`,
    );
    for (const out of outputs) {
      console.log(`  - ${toPosix(out.filename)} (${(out.bytes / 1024).toFixed(1)} KB)`);
    }
  }

  return outputs;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  buildAll();
}
