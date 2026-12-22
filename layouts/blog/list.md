{{- $siteURL := .Site.Home.Permalink -}}
# {{ .Title }}

Canonical URL: {{ .Permalink }}
Home: {{ $siteURL }}
RSS feed: {{ printf "%sindex.xml" $siteURL }}

{{ range .Pages -}}
{{- $desc := .Description | default (.Summary | plainify | htmlUnescape) | replaceRE `\s+` " " | strings.TrimSpace -}}
{{- if .Params.externalUrl -}}
- {{ .Date.Format "2006-01-02" }} — [{{ .Title }}]({{ .Params.externalUrl }}) (external){{ with $desc }}: {{ . }}{{ end }}
{{ else -}}
{{- $mdURL := "" -}}
{{- with .OutputFormats.Get "markdown" }}{{ $mdURL = .Permalink }}{{ end -}}
- {{ .Date.Format "2006-01-02" }} — [{{ .Title }}]({{ .Permalink }}){{ with $mdURL }} ([Markdown]({{ . }})){{ end }}{{ with $desc }}: {{ . }}{{ end }}
{{ end -}}
{{ end -}}
