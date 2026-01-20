import { execFile } from "node:child_process"; // Use execFile instead of exec to prevent shell injection  
import { promisify } from "node:util";  
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";  
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";  
import { z } from "zod";  
  
/**  
 * Create an MCP server for Biome linting and formatting  
 */  
const biomeServer = new McpServer({  
	name: "Biome Tools",  
	version: "1.0.0",  
});  
  
/**  
 * Biome Lint Tool  
 * Lints code with Biome  
 */  
biomeServer.tool(  
	"biome-lint",  
	"Run Biome linting on files",  
	{  
		paths: z.array(z.string()).describe("File paths to lint"),  
		configPath: z  
			.string()  
			.optional()  
			.describe("Path to the Biome configuration file"),  
	},  
	async ({ paths, configPath }) => {  
		const execFileAsync = promisify(execFile);  
		  
		try {  
			// Build command arguments array instead of string concatenation  
			const args = ["lint"];  
			  
			if (configPath) {  
				args.push("--config-path", configPath);  
			}  
			  
			// Use -- to terminate option parsing and treat paths as positional arguments  
			// This prevents paths from being interpreted as command options  
			args.push("--");  
			args.push(...paths);  
  
			// Use execFile to avoid shell interpretation of arguments  
			const { stdout, stderr } = await execFileAsync("biome", args);  
			return {  
				content: [  
					{  
						type: "text",  
						text: stdout || stderr,  
					},  
				],  
			};  
		} catch (error) {  
			return {  
				content: [  
					{  
						type: "text",  
						text: `Error running Biome lint: ${error instanceof Error ? error.message : String(error)}`,  
					},  
				],  
			};  
		}  
	},  
);  
  
/**  
 * Biome Format Tool  
 * Formats code with Biome  
 */  
biomeServer.tool(  
	"biome-format",  
	"Run Biome formatting on files",  
	{  
		paths: z.array(z.string()).describe("File paths to format"),  
		configPath: z  
			.string()  
			.optional()  
			.describe("Path to the Biome configuration file"),  
	},  
	async ({ paths, configPath }) => {  
		const execFileAsync = promisify(execFile);  
		  
		try {  
			// Build command arguments array instead of string concatenation  
			const args = ["format", "--write"];  
			  
			if (configPath) {  
				args.push("--config-path", configPath);  
			}  
			  
			// Use -- to terminate option parsing and treat paths as positional arguments  
			// This prevents paths from being interpreted as command options  
			args.push("--");  
			args.push(...paths);  
  
			// Use execFile to avoid shell interpretation of arguments  
			const { stdout, stderr } = await execFileAsync("biome", args);  
			return {  
				content: [  
					{  
						type: "text",  
						text: stdout || stderr,  
					},  
				],  
			};  
		} catch (error) {  
			return {  
				content: [  
					{  
						type: "text",  
						text: `Error running Biome format: ${error instanceof Error ? error.message : String(error)}`,  
					},  
				],  
			};  
		}  
	},  
);  
  
const transport = new StdioServerTransport();  
await biomeServer.connect(transport);
