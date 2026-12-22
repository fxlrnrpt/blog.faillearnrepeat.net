# {{ .Title }}

- **Author:** {{ .Site.Params.author.name | default "Andrey Goncharov" }}
- **Published:** {{ .Date.Format "2006-01-02" }}
{{- if ne (.Lastmod.Format "2006-01-02") (.Date.Format "2006-01-02") }}
- **Updated:** {{ .Lastmod.Format "2006-01-02" }}
{{- end }}
{{- with .Params.externalUrl }}
- **External URL:** {{ . }}
{{- else }}
- **Canonical URL:** {{ .Permalink }}
- **License:** CC BY-NC-SA 4.0 (https://creativecommons.org/licenses/by-nc-sa/4.0/)
{{- end }}
{{- with .Description }}
- **Description:** {{ . | replaceRE `\s+` " " | strings.TrimSpace }}
{{- end }}

---

{{ with .RawContent | strings.TrimSpace }}{{ . }}{{ else }}{{ with .Params.externalUrl }}This post is published externally at {{ . }}.{{ end }}{{ end }}
