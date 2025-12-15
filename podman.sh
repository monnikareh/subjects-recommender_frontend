podman login --authfile ~/.config/containers/auth.json cerit.io
podman build -t cerit.io/xrehako1/recommender-image .
podman push cerit.io/xrehako1/recommender-image:latest
kubectl rollout restart deployment recommender -n rehakova-ns
