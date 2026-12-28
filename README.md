# Cloud Notes (Serverless, AWS simulated)

No real AWS account is used. Each service is simulated locally.

| AWS service | Simulated by |
|---|---|
| API Gateway | server.mjs |
| Lambda | lambda.mjs |
| DynamoDB | data.json (browser storage on the live site) |
| IAM | policy object in lambda.mjs |
| CloudWatch | cloudwatch.log |

## Architecture (local)
```mermaid
flowchart LR
  U[Browser] --> G[API Gateway] --> L[Lambda]
  I[IAM policy] --> L
  L --> D[(DynamoDB)]
  L --> C[CloudWatch logs]
```
On the live GitHub Pages site, the handler runs inside the browser.

## Run
`node server.mjs` then open http://localhost:3000. Tests: `node --test test.mjs`

## CI/CD workflow (learning notes)
- Git tracks versions; GitHub stores the repository.
- CI: every push to main runs the tests.
- CD: if tests pass, the site is deployed to GitHub Pages.
- AWS equivalent: CodePipeline, CodeBuild and CodeDeploy.
