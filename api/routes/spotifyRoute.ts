import { 
    getArtists
} from "../controllers/spotifyController.ts"
import { Router } from "express"

const router = Router();

// GET /api/spot/search/artists
router.get('/search/artists', getArtists);
// GET /api/spot/search/songs
/* router.get('/search/songs', ); */
// GET /api/spot/

// GET /api/spot/


export default router;