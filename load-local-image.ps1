param(
    [Parameter(Mandatory = $true)]
    [string]$Image
)

$ErrorActionPreference = 'Stop'

docker --context desktop-linux image inspect $Image *> $null
if ($LASTEXITCODE -ne 0) {
    throw "Local image '$Image' is missing. Build it before loading the cluster."
}

$nodeName = kubectl get nodes -o jsonpath='{.items[0].metadata.name}'
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($nodeName)) {
    throw 'Could not identify the Docker Desktop Kubernetes node.'
}

docker --context desktop-linux save $Image |
    docker --context desktop-linux exec -i $nodeName ctr --namespace=k8s.io images import --all-platforms --digests --snapshotter=overlayfs -
if ($LASTEXITCODE -ne 0) {
    throw "Could not stream image '$Image' into containerd."
}

Write-Host "Loaded $Image into Kubernetes node $nodeName."
