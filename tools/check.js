import {chromium} from 'playwright';
import {existsSync} from 'node:fs';
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell';
export const browser=await chromium.launch({executablePath:existsSync(exe)?exe:undefined,args:['--no-sandbox']});
