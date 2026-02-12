package com.movies.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

@Service
public class OmdbService {

    private static final String OMDB_URL = "https://www.omdbapi.com/";

    @Value("${omdb.api.key}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    public String search(String query, Integer page) {
        UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(OMDB_URL)
                .queryParam("apikey", apiKey)
                .queryParam("s", query)
                .queryParam("r", "json");
        if (page != null && page > 0) {
            builder.queryParam("page", page);
        }
        String url = builder.toUriString();
        return restTemplate.getForObject(url, String.class);
    }

    public String getById(String imdbId) {
        // Doc: apikey, i (IMDb ID), r (json), plot (short|full)
        String url = UriComponentsBuilder.fromHttpUrl(OMDB_URL)
                .queryParam("apikey", apiKey)
                .queryParam("i", imdbId)
                .queryParam("r", "json")
                .queryParam("plot", "full")
                .toUriString();
        return restTemplate.getForObject(url, String.class);
    }
}
