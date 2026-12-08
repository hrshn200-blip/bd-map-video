// `npm run data` সফল হলে এই ফাইলটি geoBoundaries থেকে পাওয়া নির্ভুল বিভাগ-সীমানা দিয়ে বদলে যায়।
// null থাকলে geo.ts-এর হাতে-আঁকা আনুমানিক সীমানা ব্যবহার হয়।
import type {LL} from '../math';
export const REAL_DIVISIONS: Record<string, LL[]> | null = null;
