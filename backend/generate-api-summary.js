const fs = require('fs');
const spec = JSON.parse(fs.readFileSync('../docs/api-spec.json', 'utf8'));

let md = '# EventHub API Summary\n\n';
md += 'This document provides a summary of all API endpoints available in the EventHub system.\n\n';

const tagsMap = {};
for (const [path, methods] of Object.entries(spec.paths)) {
  for (const [method, details] of Object.entries(methods)) {
    const tags = details.tags || ['Uncategorized'];
    tags.forEach(tag => {
      if (!tagsMap[tag]) tagsMap[tag] = [];
      
      let roles = 'Public';
      if (details.security && details.security.length > 0) {
        roles = 'Authenticated';
        // Try to extract roles from description if possible, but NestJS doesn't expose Roles easily in Swagger without custom decorators.
        // We will default to Authenticated if security is present.
      }
      
      tagsMap[tag].push({
        method: method.toUpperCase(),
        path: path,
        summary: details.summary || 'No description',
        roles: roles
      });
    });
  }
}

for (const [tag, endpoints] of Object.entries(tagsMap)) {
  md += `## ${tag}\n\n`;
  md += '| Method | Path | Description | Role |\n';
  md += '|---|---|---|---|\n';
  endpoints.forEach(ep => {
    md += `| \`${ep.method}\` | \`${ep.path}\` | ${ep.summary} | ${ep.roles} |\n`;
  });
  md += '\n';
}

fs.writeFileSync('../docs/api-summary.md', md);
console.log('Generated docs/api-summary.md');
