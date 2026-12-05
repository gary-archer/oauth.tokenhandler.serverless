import {builtinModules} from 'module';
import path from 'path';
import {defineConfig, type RolldownOptions} from 'rolldown';

const outputFolder = 'dist';

// dprint-ignore
const options: RolldownOptions = {

    platform: 'node',

    transform: {
        target: 'es2025',
    },

    input: './src/lambda/wildcard.ts',
    output: {

        // Output ECMAScript modules
        dir: outputFolder,
        format: 'esm',
        minify: true,

        // Set the chunk name for the lambda
        entryFileNames: 'wildcard.js',

        // Enable source maps and use correct paths to support debugging
        sourcemap: true,
        sourcemapPathTransform: (relativeSourcePath: string, sourcemapPath: string) => {
            return path.resolve(path.dirname(sourcemapPath), relativeSourcePath);
        },
    },

    // Avoid packaging built in modules
    external: [
        ...builtinModules,
        ...builtinModules.map((m: string) => `node:${m}`),
        'aws-sdk',
    ],

    watch: {
        clearScreen: false,
    },
};

export default defineConfig(options);
