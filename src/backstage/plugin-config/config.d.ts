export interface Config {
  /** The config of the status plugin. */
  status?: {
    provider: {
      /**
       * The address of the status page of the company.
       * @visibility frontend
       */
      url: string;
      /**
       * The token for the API of the status page. Only the backend of the plugin uses it.
       * @visibility secret
       */
      apiToken?: string;
    };
    /**
     * How often the page asks for the states, in seconds. The default is 60.
     * @visibility frontend
     */
    refreshSeconds?: number;
    /**
     * The services that the page lists.
     * @deepVisibility frontend
     */
    services?: Array<{
      /** The name of the service at the status page. */
      name: string;
      /** The name that people read. The default is the name. */
      title?: string;
    }>;
  };
}
