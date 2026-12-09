# {{ .Title }}

- **Author:** {{ .Site.Params.author.name | default "Andrey Goncharov" }}
- **Published:** {{ .Date.Format "2006-01-02" }}
{{- if ne (.Lastmod.Format "2006-01-02") (.Date.Format "2006-01-02") }}
- **Updated:** {{ .Lastmod.Format "2006-01-02" }}
{{- end }}
- **Canonical URL:** {{ .Permalink }}
- **License:** CC BY-NC-SA 4.0 (https://creativecommons.org/licenses/by-nc-sa/4.0/)
{{- with .Description }}
- **Description:** {{ . | replaceRE `\s+` " " | strings.TrimSpace }}
{{- end }}

---

{{ .RawContent | strings.TrimSpace }}
