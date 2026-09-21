import "dotenv/config";
import axios from "axios";
import { defineConfig } from "orval";
import baseConfig from "./src/lib/configs/base";

const orvalConfig = async () => {
  const { backendDomain, frontendDomain } = baseConfig;

  const [HeyroomBESwagger] = await Promise.all([
    axios.get(`${backendDomain}/openapi.json`, {
      headers: { Origin: frontendDomain },
    }),
  ]);

  return defineConfig({
    "HEYROOM API": {
      output: {
        mode: "tags",
        target: "src/api/endpoints",
        schemas: "src/api/models",
        client: "react-query",
        override: {
          query: {
            useQuery: true,
            useInfinite: false,
          },
          mutator: {
            path: "src/api/mutator/custom-instance.ts",
            name: "mainInstance",
          },
          header: () => "/* eslint-disable */\r\n",
          operations: {
            getPosts: {
              query: {
                useInfinite: true,
                useInfiniteQueryParam: "page",
              },
            },
            postSystemBackup: {
              mutator: {
                path: "src/api/mutator/fetch-instance.ts",
                name: "fetchInstance",
              },
            },
          },
        },
      },
      input: {
        target: HeyroomBESwagger.data,
        filters: {
          tags: ["Authentication", /(((Library)|(Module)) - )?/],
        },
      },
    },
  });
};

export default orvalConfig;
