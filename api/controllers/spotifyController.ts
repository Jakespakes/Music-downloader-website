import { getAccessToken, searchArtists } from "../services/spotifyService.ts";

export const getArtists = async (req: any, res: any, next: any) => {
	try {
        const query: string = req.query.q;

		const token = await getAccessToken();
		res.json(await searchArtists(token, query));
	} catch (error) {
		next(error);
	}
}