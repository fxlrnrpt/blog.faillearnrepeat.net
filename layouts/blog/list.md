{{- $siteURL := .Site.Home.Permalink -}}
# {{ .Title }}

Canonical URL: {{ .Permalink }}
Home: {{ $siteURL }}
RSS feed: {{ printf "%sindex.xml" $siteURL }}

{{ range .Pages -}}
{{- $mdURL := "" -}}
{{- with .OutputFormats.Get "markdown" }}{{ $mdURL = .Permalink }}{{ end -}}
{{- $desc := .Description | default (.Summary | plainify | htmlUnescape) | replaceRE `\s+` " " | strings.TrimSpace -}}
- {{ .Date.Format "2006-01-02" }} — [{{ .Title }}]({{ .Permalink }}){{ with $mdURL }} ([Markdown]({{ . }})){{ end }}{{ with $desc }}: {{ . }}{{ end }}
{{ end -}}
