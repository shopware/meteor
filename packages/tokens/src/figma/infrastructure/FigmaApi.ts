import { type HttpClient } from '../../common/domain/http-client/HttpClient.js';
import { z } from 'zod';

const variableAlias = z.object({
  id: z.string().regex(/^VariableID:([0-9a-f]{40}\/)?\d+:\d+$/),
  type: z.literal('VARIABLE_ALIAS'),
});

const colorValue = z.object({
  r: z.number(),
  g: z.number(),
  b: z.number(),
  a: z.number(),
});

export type FigmaVariable = z.infer<typeof variableSchema>;
const variableSchema = z.object({
  id: z.string(),
  name: z.string(),
  key: z.string(),
  variableCollectionId: z.string(),
  resolvedType: z.enum(['BOOLEAN', 'FLOAT', 'STRING', 'COLOR']),
  valuesByMode: z.record(
    z.string(),
    z.union([z.boolean(), z.number(), z.string(), variableAlias, colorValue]),
  ),
  remote: z.boolean(),
  description: z.string(),
  hiddenFromPublishing: z.boolean(),
  scopes: z.array(z.unknown()),
});

export type FigmaVariableCollection = z.infer<typeof variableCollection>;
const variableCollection = z.object({
  id: z.string(),
  name: z.string(),
  key: z.string(),
  modes: z.array(z.object({ modeId: z.string(), name: z.string() })),
  defaultModeId: z.string(),
  remote: z.boolean(),
  hiddenFromPublishing: z.boolean(),
  variableIds: z.array(z.string()),
});

export type FigmaApiResponse = z.infer<typeof responseSchema>;
const responseSchema = z.object({
  status: z.number(),
  error: z.boolean(),
  meta: z.object({
    variables: z.record(z.string(), variableSchema),
    variableCollections: z.record(z.string(), variableCollection),
  }),
});

export type FigmaVariableValue =
  | boolean
  | number
  | string
  | { r: number; g: number; b: number; a: number }
  | { type: 'VARIABLE_ALIAS'; id: string };

export type FigmaVariableChange = {
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  id: string;
  name?: string;
  variableCollectionId?: string;
  resolvedType?: 'BOOLEAN' | 'FLOAT' | 'STRING' | 'COLOR';
  description?: string;
  hiddenFromPublishing?: boolean;
};

export type FigmaVariablesRequest = {
  variables: FigmaVariableChange[];
  variableModeValues: {
    variableId: string;
    modeId: string;
    value: FigmaVariableValue;
  }[];
};

type Config = {
  apiKey: string;
};

export class FigmaApi {
  constructor(
    private readonly config: Config,
    private readonly httpClient: HttpClient,
  ) {}

  getLocalVariablesOfFile(fileKey: string) {
    return this.httpClient
      .get(`https://api.figma.com/v1/files/${fileKey}/variables/local`, {
        Accept: '*/*',
        'X-Figma-Token': this.config.apiKey,
      })
      .then((response) => {
        try {
          return responseSchema.parse(response);
        } catch (error) {
          const notAZodError = !(error instanceof z.ZodError);
          if (notAZodError) throw error;

          throw new Error(
            `Failed to parse Figma API response: ${error.message}`,
          );
        }
      })
      .then((response) => {
        // filter out all remote variables and variable collections
        response.meta.variables = Object.fromEntries(
          Object.entries(response.meta.variables).filter(
            ([_, variable]) => !variable.remote,
          ),
        );

        response.meta.variableCollections = Object.fromEntries(
          Object.entries(response.meta.variableCollections).filter(
            ([_, collection]) => !collection.remote,
          ),
        );

        return response;
      });
  }

  /** Figma applies the request as a whole or not at all. */
  postVariables(fileKey: string, request: FigmaVariablesRequest) {
    return this.httpClient
      .post(`https://api.figma.com/v1/files/${fileKey}/variables`, request, {
        'X-Figma-Token': this.config.apiKey,
      })
      .catch((error: unknown) => {
        throw new Error(
          `Failed to write the variables to Figma: ${error instanceof Error ? error.message : String(error)}`,
        );
      });
  }
}
