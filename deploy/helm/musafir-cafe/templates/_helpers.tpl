{{/*
Shared snippets used by the other templates. Files starting with "_" are not
sent to Kubernetes; they only define reusable pieces.
*/}}

{{/* Resource name, e.g. "cafe-musafir-cafe" for release "cafe". */}}
{{- define "musafir-cafe.fullname" -}}
{{- printf "%s-%s" .Release.Name .Chart.Name | trunc 63 | trimSuffix "-" -}}
{{- end -}}

{{/* Labels used to pick this release's pods. Must never change after install. */}}
{{- define "musafir-cafe.selectorLabels" -}}
app.kubernetes.io/name: {{ .Chart.Name }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end -}}

{{/* Full label set put on every resource. */}}
{{- define "musafir-cafe.labels" -}}
{{ include "musafir-cafe.selectorLabels" . }}
app.kubernetes.io/version: {{ .Values.image.tag | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
helm.sh/chart: {{ printf "%s-%s" .Chart.Name .Chart.Version }}
{{- end -}}
