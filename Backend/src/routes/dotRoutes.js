import express from "express";
import axios from "axios";

const router = express.Router();

router.get("/search/:dotNumber", async (req, res) => {
  try {
    const { dotNumber } = req.params;

    const response = await axios.get(
      "https://data.transportation.gov/resource/az4n-8mr2.json",
      {
        params: { dot_number: dotNumber },
      },
    );

    res.status(200).json({
      success: true,
      data: response.data,
    });
  } catch (error) {
    console.error("DOT API Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch DOT details",
    });
  }
});

export default router;
