{{- $siteURL := .Site.Home.Permalink -}}
{{- $bio := .RawContent | replaceRE `(?m)^<img[^>]*>\s*` "" | replaceRE `<br\s*/?>` "" | replaceRE `\]\(/cv\)` (printf "](%scv)" $siteURL) | strings.TrimSpace -}}
# {{ .Site.Title }}

> {{ .Site.Params.description }}

Canonical URL: {{ $siteURL }}
LLMs index: {{ printf "%sllms.txt" $siteURL }}
RSS feed: {{ printf "%sindex.xml" $siteURL }}
License: CC BY-NC-SA 4.0 (https://creativecommons.org/licenses/by-nc-sa/4.0/)

{{ $bio }}

## Selected Publications

Full list on [Google Scholar](https://scholar.google.com/citations?user=gVWSh9kAAAAJ).

{{ range .Site.Data.publications -}}
- {{ with .date }}**{{ . }}** — {{ end }}{{ if .url }}[{{ .title }}]({{ .url }}){{ else }}{{ .title }}{{ end }}{{ with .authors }} ({{ . }}){{ end }}{{ with .venue }} · *{{ . }}*{{ end }}{{ with .note }} — {{ . }}{{ end }}{{ with .links }}{{ range . }} [{{ .label }}]({{ .url }}){{ end }}{{ end }}
{{ end }}
## News

{{ range .Site.Data.news -}}
- **{{ .date }}** — {{ .text }}
{{ end }}
## Blog

Subscribe via [RSS]({{ printf "%sindex.xml" $siteURL }}) or [email](https://newsletter.faillearnrepeat.net/). [All posts]({{ printf "%sblog/" $siteURL }}) ([Markdown]({{ printf "%sblog/index.md" $siteURL }})).

{{ range (where .Site.RegularPages "Section" "blog") -}}
{{- if not .Params.hideFromHome -}}
{{- if .Params.externalUrl -}}
- {{ .Date.Format "2006-01-02" }} — [{{ .Title }}]({{ .Params.externalUrl }}) (external)
{{ else -}}
{{- $mdURL := "" -}}
{{- with .OutputFormats.Get "markdown" }}{{ $mdURL = .Permalink }}{{ end -}}
- {{ .Date.Format "2006-01-02" }} — [{{ .Title }}]({{ .Permalink }}){{ with $mdURL }} ([Markdown]({{ . }})){{ end }}
{{ end -}}
{{ end -}}
{{ end -}}
