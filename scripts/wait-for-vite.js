import { execSync } from 'child_process';

const MAX_RETRIES = 30;
const DELAY_MS = 1000;

async function wait() {
    for (let i = 0; i < MAX_RETRIES; i++) {
        try {
            const res = await fetch('http://localhost:5173');
            if (res.ok) {
                execSync('npx electron .', { stdio: 'inherit' });
                return;
            }
        } catch {
            // Vite not ready yet
        }
        await new Promise((r) => setTimeout(r, DELAY_MS));
    }
    console.error('Timed out waiting for Vite dev server.');
    process.exit(1);
}

wait();
