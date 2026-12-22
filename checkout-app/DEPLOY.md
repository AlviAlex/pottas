# Deploying a preview on Render

The repository includes a `render.yaml` file at its root. It deploys the standalone app in `checkout-app` as one Node web service with a persistent disk.

1. Push `render.yaml` and `checkout-app` to your GitHub repository. The app's `.gitignore` excludes local data.
2. In the Render dashboard, choose **New** → **Blueprint** and connect the GitHub repository.
3. Review the proposed service and disk costs, then apply the Blueprint.
4. Once the service is live, open its Render URL for the shop and append `/seller` for the seller workspace.

The configured paid service stores orders, products and categories on the attached disk. The disk starts empty. Add products and categories from the seller workspace.

## Important limitation

The current seller workspace has no sign-in or access restrictions. Use only fictional information for a public preview. The app needs a production-ready seller access and data protection design before accepting real customer orders.
