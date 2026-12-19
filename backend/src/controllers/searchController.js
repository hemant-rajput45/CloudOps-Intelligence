import { searchRecords } from '../services/globalSearchService.js';

export async function search(req, res) {
  res.json({ data: await searchRecords(req.user._id, req.validatedQuery.q) });
}
