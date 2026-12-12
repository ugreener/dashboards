#!/usr/bin/env python3
"""Generate per-beat narration audio with Kokoro (local, offline) and a timing file.

Usage:
  ~/.local/share/kokoro-venv/bin/python tools/tts.py virtdr-292 [--chapters 0,1,2] [--voice af_heart]

Writes public/audio/<ticket>/<beat-id>.wav (git-ignored, regenerable),
src/<ticket>/timing.json (committed) with each beat's audio duration, and
src/<ticket>/tts-env.json (committed) with the exact TTS stack that produced it.
"""
import argparse
import hashlib
import json
import os
import re
import sys
from importlib.metadata import PackageNotFoundError, version

import soundfile as sf
import yaml
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
MODELS = os.path.expanduser("~/.local/share/kokoro-models")
PIN_PATH = os.path.join(ROOT, "tools", "tts-pin.json")
DEFAULT_PAUSE = 0.8  # seconds of silence after a beat unless beats.yaml sets pause_after


def sha256_file(path: str) -> str:
    digest = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def package_version() -> str:
    try:
        return version("kokoro-onnx")
    except PackageNotFoundError:
        return "unknown"


def pinned_model_release() -> str:
    try:
        with open(PIN_PATH) as f:
            return str(json.load(f).get("model_release", "unknown"))
    except (OSError, ValueError):
        return "unknown"


def check_model_against_pin(models_dir: str, release: str) -> None:
    try:
        with open(PIN_PATH) as f:
            pin = json.load(f)
    except (OSError, ValueError):
        return
    if pin.get("model_release") != release:
        return
    for key, name in (("model_sha256", "kokoro-v1.0.onnx"), ("voices_sha256", "voices-v1.0.bin")):
        expected = pin.get(key)
        path = os.path.join(models_dir, name)
        if expected and os.path.exists(path) and sha256_file(path) != expected:
            raise SystemExit(f"{name} in {models_dir} does not match tools/tts-pin.json for {release}")


def check_ticket_stack(env_path: str, models_dir: str, release: str) -> None:
    if not os.path.exists(env_path):
        return
    try:
        with open(env_path) as f:
            env = json.load(f)
    except (OSError, ValueError):
        return
    if env.get("model_release") != release:
        raise SystemExit(
            f"{env_path} records {env.get('model_release')}, run uses {release}; "
            "use --allow-stack-change only for a deliberate re-stack"
        )
    if env.get("package") != package_version():
        raise SystemExit(
            f"{env_path} records kokoro-onnx {env.get('package')}, installed {package_version()}; "
            "install the recorded version or use --allow-stack-change"
        )
    for key, name in (("model_sha256", "kokoro-v1.0.onnx"), ("voices_sha256", "voices-v1.0.bin")):
        expected = env.get(key)
        path = os.path.join(models_dir, name)
        if expected and os.path.exists(path) and sha256_file(path) != expected:
            raise SystemExit(
                f"{name} in {models_dir} does not match {env_path}; "
                "use the recorded model or --allow-stack-change"
            )


def write_env(path: str, models_dir: str, release: str, voice: str, speed: float, lang: str, rate: int) -> None:
    model_file = os.path.join(models_dir, "kokoro-v1.0.onnx")
    voices_file = os.path.join(models_dir, "voices-v1.0.bin")
    env = {
        "package": package_version(),
        "model_release": release,
        "model_file": "kokoro-v1.0.onnx",
        "model_bytes": os.path.getsize(model_file),
        "model_sha256": sha256_file(model_file),
        "voices_file": "voices-v1.0.bin",
        "voices_bytes": os.path.getsize(voices_file),
        "voices_sha256": sha256_file(voices_file),
        "voice": voice,
        "speed": speed,
        "lang": lang,
        "sample_rate": rate,
    }
    directory = os.path.dirname(path)
    if directory:
        os.makedirs(directory, exist_ok=True)
    with open(path, "w") as f:
        json.dump(env, f, indent=2)
        f.write("\n")

# Exact-token replacements applied before generic rules (order matters: longest first).
SPOKEN = {
    "VIRTDR-307": "VIRT D R three oh seven",
    "ocp-primary": "O C P primary",
    "ocp-secondary": "O C P secondary",
    "gitops-vm-protection": "Git Ops V M protection",
    "VolumeGroupReplicationContent": "Volume Group Replication Content",
    "VolumeGroupReplicationClass": "Volume Group Replication Class",
    "VolumeGroupReplication": "Volume Group Replication",
    "DestinationInfoAvailable": "Destination Info Available",
    "GetReplicationDestinationInfo": "get replication destination info",
    "ModifyVolumeGroupMembership": "modify volume group membership",
    "ClusterDataProtected": "Cluster Data Protected",
    "ClusterDataReady": "Cluster Data Ready",
    "WaitForResourceRestore": "Wait For Resource Restore",
    "WaitForReadiness": "Wait For Readiness",
    "Total/Restored": "total restored",
    "ClaimMisbound": "Claim Misbound",
    "claimRef": "claim ref",
    "volumeHandle": "volume handle",
    "spec.csi.volumeHandle": "spec dot C S I dot volume handle",
    "bind-completed": "bind completed",
    "destination-volume-handle": "destination volume handle",
    "ocs-storagecluster-ceph-rbd-virtualization": "O C S storage cluster Ceph R B D virtualization",
    "2m-vm": "two minute V M policy",
    "flatten-mode": "flatten mode",
    "8/1": "eight slash one",
    "6/1": "six slash one",
    "8/0": "eight slash zero",
    "4.22": "four point twenty-two",
    "e6d8e968": "E six D eight E nine six eight",
    "4.22.999": "four point twenty-two point nine nine nine",
    "aa9dfb8": "A A nine D F B eight",
    "PR 2693": "P R two six nine three",
    "PR 2701": "P R two seven oh one",
    "b36b8acf": "B three six B eight A C F",
    "c3d34b97": "C three D three four B nine seven",
    "3d71169c": "three D seven one one six nine C",
    "c984999f": "C nine eight four nine nine nine F",
    "a9e7ce06": "A nine E seven C E oh six",
    "8a173450": "eight A one seven three four five oh",
    "09c6964d": "oh nine C six nine six four D",
    "04456de5": "oh four four five six D E five",
    "vr-retained": "V R retained",
    "VGRC": "V G R C",
    "VRC": "V R C",
    "VGR": "V G R",
    "dataSource.kind": "data source kind",
    "dataSource": "data source",
    "vgr": "V G R",
    "consistency-group": "consistency group",
    "UIDs": "U I Ds",
    "UID": "U I D",
    "ODF": "O D F",
    "VIRTDR-342": "VIRT D R three forty-two",
    "VIRTDR-360": "VIRT D R three sixty",
    "VIRTDR-344": "VIRT D R three forty-four",
    "DFBUGS-6934": "D F bugs six nine three four",
    "DFBUGS-9565": "D F bugs nine five six five",
    "hammerdb-win-drpc": "hammer D B win D R P C",
    "hammerdb-win-rootdisk": "hammer D B win root disk",
    "hammerdb-win-datadisk": "hammer D B win data disk",
    "hammerdb-win": "hammer D B win",
    "dell-vm-drpc": "dell V M D R P C",
    "dell-vm-workload": "dell V M workload",
    "dell-vm-placement-decision-1": "dell V M placement decision one",
    "dell-vm-placement": "dell V M placement",
    "dell-win-workload": "dell win workload",
    "csivol-ec5862ac71": "C S I volume E C five eight six two A C seven one",
    "csivol-f756724d1d": "C S I volume F seven five six seven two four D one D",
    "csivol-31136f5c90": "C S I volume three one one three six F five C nine zero",
    "csivol-2a761d921f": "C S I volume two A seven six one D nine two one F",
    "powerstore-vrc-15m": "Power Store V R C fifteen M",
    "hammerdb-rhel9-rootdisk": "hammer D B R H E L nine root disk",
    "hammerdb-rhel9-datadisk": "hammer D B R H E L nine data disk",
    "hammerdb-rhel9-rootdisk-grp": "hammer D B R H E L nine root disk group",
    "hammerdb-rhel9-datadisk-grp": "hammer D B R H E L nine data disk group",
    "hammerdb-rhel9-grp": "hammer D B R H E L nine group",
    "hammerdb-rhel9": "hammer D B R H E L nine",
    "gitops-vms": "Git Ops V M S",
    "openshift-gitops": "OpenShift GitOps",
    "next_sync_timestamp": "next sync timestamp",
    "ocp-4.22-rhdr-dell": "O C P four point twenty-two R H D R dell",
    "clusters/dell-s4/workloads": "clusters dell S four workloads",
    "elsapassaro/ramendr-starter-kit": "elsa passaro ramendr starter kit",
    "worker-0": "worker zero",
    "csi-addons": "C S I add ons",
    "ramen-metadata": "ramen metadata",
    "csivol-841ca78019": "C S I volume eight four one C A seven eight zero one nine",
    "csivol-3471d7938c": "C S I volume three four seven one D seven nine three eight C",
    "cloudinit-hammerdb": "cloud init hammer D B",
    "2,252,463": "two million two hundred fifty-two thousand four hundred sixty-three",
    "VIRTDR-343": "VIRT D R three forty-three",
    "VIRTDR-334": "VIRT D R three thirty-four",
    "VIRTDR-333": "VIRT D R three thirty-three",
    "VIRTDR-292": "VIRT D R two ninety-two",
    "VIRTDR-361": "VIRT D R three sixty-one",
    "12aa0804": "twelve A A oh eight oh four",
    "autoResync": "auto resync",
    "ramendr.openshift.io/consistency-group": "ramen D R dot openshift dot I O slash consistency group",
    "failoverCluster": "failover cluster",
    "preparePVCForVRDeletion": "prepare P V C for V R deletion",
    "undoPVRetention": "undo P V retention",
    "Complete_Data_Connection_Loss": "Complete Data Connection Loss",
    "DestinationInfoAvailable": "Destination Info Available",
    "DestinationInfoPending": "Destination Info Pending",
    "FailedToResync": "Failed To Resync",
    "KubeObjectsReady": "Kube Objects Ready",
    "DFBUGS-12519": "D F bugs twelve five one nine",
    "DFBUGS-12906": "D F bugs twelve nine oh six",
    "dell-win-drpc": "dell win D R P C",
    "Failed_Over": "Failed Over",
    "ResyncVolume": "resync volume",
    "RsStateFailedOver": "R S state failed over",
    "OutOfRange": "out of range",
    "resync-on-primary": "resync on primary",
    "drplacementcontrol.ramendr.openshift.io/resync-on-primary": "D R placement control dot ramendr dot openshift dot I O slash resync on primary",
    "replication.storage.openshift.io/resync-on-primary": "replication dot storage dot openshift dot I O slash resync on primary",
    "VIRTDR-167": "VIRT D R one sixty-seven",
    "VIRTDR-477": "VIRT D R four seventy-seven",
    "VIRTDR-478": "VIRT D R four seventy-eight",
    "DFBUGS-12498": "D F bugs one two four nine eight",
    "DFBUGS-12487": "D F bugs twelve four eight seven",
    "DFBUGS-6801": "D F bugs six eight oh one",
    "powerstore-controller": "power store controller",
    "csi-addons-controller-manager": "C S I add ons controller manager",
    "csi-addons-system": "C S I add ons system",
    "OLM": "O L M",
    "RHDR": "R H D R",
    "DemoteVolume": "demote volume",
    "GetVolumeReplicationInfo": "get volume replication info",
    "Requeue": "re queue",
    "pvc-protection": "P V C protection",
    "UTC": "U T C",
    "VirtualMachineInstance": "Virtual Machine Instance",
    "VirtualMachine": "Virtual Machine",
    "VolumeReplicationGroup": "Volume Replication Group",
    "VolumeReplicationClass": "Volume Replication Class",
    "VolumeReplication": "Volume Replication",
    "repl-to-vsab-15m": "repl to V S A B fifteen M",
    "apiVersion": "A P I version",
    "protectedNamespaces": "protected namespaces",
    "DeleteVolumeGroup": "delete volume group",
    "DisableVolumeReplication": "disable volume replication",
    "CreateVolumeGroup": "create volume group",
    "DataVolumes": "Data Volumes",
    "DataVolume": "Data Volume",
    "PlacementDecision": "Placement Decision",
    "ApplicationSet": "Application Set",
    "virt-launcher": "virt launcher",
    "virt-controller": "virt controller",
    "virt-handler": "virt handler",
    "VMware": "V M ware",
    "vSphere": "v Sphere",
    "vMotion": "v Motion",
    "VMFS": "V M F S",
    "VMDK": "V M D K",
    "RDM": "R D M",
    "SRM": "S R M",
    "SRA": "S R A",
    "SSO": "S S O",
    "VLAN": "V LAN",
    "HA": "H A",
    "DRS": "D R S",
    "OVN": "O V N",
    "OIDC": "O I D C",
    "RBAC": "R B A C",
    "vDS": "v D S",
    "descheduler": "de scheduler",
    "ESXi": "E S X i",
    "VRA": "V R A",
    "VPG": "V P G",
    "q66lw": "q sixty six L W",
    "PowerStore": "Power Store",
    "RPOs": "R P Os",
    "RWO": "R W O",
    "DRPolicy": "D R Policy",
    "DRCluster": "D R Cluster",
    "DRPlacementControl": "D R Placement Control",
    "VIRTDR-333": "VIRT D R three thirty-three",
    "ManagedClusterLeaseUpdateStopped": "Managed Cluster Lease Update Stopped",
    "RetainedForFailover": "Retained For Failover",
    "hammerdb-drpc-openshift-dr-ops-vrg-mw": "hammer D B D R P C, openshift D R ops, V R G M W",
    "hammerdb-drpc-openshift-dr-ops-vrg-mcv": "hammer D B D R P C, openshift D R ops, V R G M C V",
    "hammerdb-drpc-hammerdb-ns-mw": "hammer D B D R P C, hammer D B, N S M W",
    "hammerdb-placement-decision-1": "hammer D B placement decision one",
    "hammerdb-placement": "hammer D B placement",
    "hammerdb-drpc": "hammer D B D R P C",
    "Spoke-0": "spoke zero",
    "Spoke-1": "spoke one",
    "openshift-dr-ops": "openshift D R ops",
    "openshift-adp": "openshift A D P",
    "minio-on-hub": "min I O on hub",
    "WaitOnUserToCleanUp": "Wait On User To Clean Up",
    "WaitingForResourceRestore": "Waiting For Resource Restore",
    "FailingOver": "Failing Over",
    "FailedOver": "Failed Over",
    "PeerReady": "Peer Ready",
    "VIRTDR-310": "VIRT D R three ten",
    "VIRTDR-308": "VIRT D R three oh eight",
    "hammerdb": "hammer D B",
    "OADP": "O A D P",
    "VM's": "V M's",
    "Velero": "Velero",
    "Velero's": "Velero's",
    "volumereplicationgroups.ramendr.openshift.io/pvc-vr-protection": "volume replication groups, ramen D R dot openshift dot I O, slash P V C V R protection",
    "ocp-4.22-rhdr-dell": "O C P four twenty-two R H D R Dell",
    "clusters/dell-s4/workloads": "clusters, dell S four, workloads",
    "experimental-scheduling-disable": "experimental scheduling disable",
    "powerstore-vrc-15m": "powerstore V R C fifteen M",
    "pvc-vr-protection": "P V C V R protection",
    "dell-vm-placement-decision-1": "dell V M placement decision one",
    "dell-vm-drpc-gitops-vms-vrg-mw": "dell V M D R P C, git ops V M S, V R G M W",
    "dell-vm-drpc-gitops-vms-vrg-mcv": "dell V M D R P C, git ops V M S, V R G M C V",
    "hammerdb-rhel9-rootdisk": "hammer D B R H E L nine root disk",
    "hammerdb-rhel9-datadisk": "hammer D B R H E L nine data disk",
    "VIRTDR-308": "VIRT D R three oh eight",
    "VIRTDR-316": "VIRT D R three sixteen",
    "9e3b6608": "nine E three B, six six oh eight",
    "41b0880b": "four one B, oh eight eight oh B",
    "systemd": "system D",
    "KubeVirt": "Kube Virt",
    "dell-vm-placement": "dell V M placement",
    "dell-vm-workload-spoke-0": "dell V M workload spoke zero",
    "dell-vm-workload-spoke-1": "dell V M workload spoke one",
    "dell-vm-workload": "dell V M workload",
    "dell-vm-drpc": "dell V M D R P C",
    "dr-policy-15m": "D R policy fifteen M",
    "dr-policy-5m": "D R policy five minute",
    "test-478-vgr-resync-drpc": "test four seventy-eight V G R resync D R P C",
    "test-478-vgr-resync": "test four seventy-eight V G R resync",
    "powerstore-sc-group": "powerstore S C group",
    "powerstore-vgrc-5m": "powerstore V G R C five minute",
    "powerstore-vrc-group-5m": "powerstore V R C group five minute",
    "powerstore-vgrc-15m": "powerstore V G R C fifteen minute",
    "powerstore-vrc-group-15m": "powerstore V R C group fifteen minute",
    "dell-vm-placement-drpc": "dell V M placement D R P C",
    "hammerdb-rhel9-rootdisk-mgd-grp": "hammer D B R H E L nine root disk managed group",
    "hammerdb-rhel9-datadisk-mgd-grp": "hammer D B R H E L nine data disk managed group",
    "hammerdb-rhel9-mgd-grp": "hammer D B R H E L nine managed group",
    "csivol-5a803ae045": "C S I volume five A eight zero three A E oh four five",
    "csivol-1bdcd8b387": "C S I volume one B D C D eight B three eight seven",
    "DataVolumeClaimAdoption": "DataVolume claim adoption",
    "PromoteVolume": "promote volume",
    "hammerdb-rhel9": "hammer D B R H E L nine",
    "ramen-metadata": "ramen metadata",
    "powerstore-sc": "powerstore S C",
    "gitops-vms": "git ops V M S",
    "acm-placement": "A C M placement",
    "ramendr-postgresql.service": "ramen D R Postgres service",
    "ramendr-dr-hammerdb.service": "ramen D R Hammer D B service",
    "skip-reconcile": "skip reconcile",
    "drprotection": "D R protection",
    "PostgreSQL": "Postgres",
    "HammerDB": "Hammer D B",
    "TPC-C": "T P C C",
    "RHEL": "R H E L",
    "VSA-A-A": "V S A A node A",
    "VSA-A-B": "V S A A node B",
    "VSA-B-A": "V S A B node A",
    "VSA-B-B": "V S A B node B",
    "VSA-A": "V S A A",
    "VSA-B": "V S A B",
    "VSA2-A-A": "V S A two A node A",
    "VSA2-A-B": "V S A two A node B",
    "VSA2-B-A": "V S A two B node A",
    "VSA2-B-B": "V S A two B node B",
    "VSA2-A": "V S A two A",
    "VSA2-B": "V S A two B",
    "VSA": "V S A",
    "vCenter": "V center",
    "edge36": "edge thirty-six",
    "edge95": "edge ninety-five",
    "edge97": "edge ninety-seven",
    "ocp-edge36": "O C P edge thirty-six",
    "ocp-edge95": "O C P edge ninety-five",
    "ocp-edge97": "O C P edge ninety-seven",
    "spoke-0": "spoke zero",
    "spoke-1": "spoke one",
    "worker-2": "worker two",
    "gRPC": "G R P C",
    "NVMe/TCP": "N V M E over T C P",
    "NVMe": "N V M E",
    "libvirt": "lib virt",
    "PausedIOError": "Paused I O Error",
    "csi-addons": "C S I addons",
    "RamenDR/ramen": "Ramen D R, ramen",
    "RamenDR": "Ramen D R",
    "container-storage-interface/spec": "container storage interface, spec",
    "container-storage-interface": "container storage interface",
    "csi-addons/spec": "C S I addons, spec",
    "csi-addons/kubernetes-csi-addons": "C S I addons, kubernetes C S I addons",
    "kubernetes-csi-addons": "kubernetes C S I addons",
    "csi-powerstore": "C S I powerstore",
    "ceph-csi": "ceph C S I",
    "dell-csi": "dell C S I",
    "CephFS": "Ceph F S",
    "S3": "S three",
    "Ramen": "Ramen",
    "Argo CD": "Argo C D",
    "ACM's": "A C M's",
    "pvcSelector": "P V C selector",
    "OpenShift 4.22": "OpenShift four twenty-two",
    "MinIO": "min I O",
    "storageid": "storage I D",
    "replicationid": "replication I D",
    "groupreplicationid": "group replication I D",
    "hostpath-csi": "host path C S I",
    "martjack": "mart jack",
    "nnevin": "Nevin",
    "sughosh": "Sue gosh",
    "DFBUGS-12492": "D F bugs twelve four nine two",
    "DFBUGS-12673": "D F bugs twelve six seven three",
    "DFBUGS-12693": "D F bugs twelve six nine three",
    "DFBUGS-12694": "D F bugs twelve six nine four",
    "accessibleTopology": "accessible topology",
    "ramendr.openshift.io/accessibleTopology": "ramen D R dot openshift dot I O slash accessible topology",
    "nodeAffinity": "node affinity",
    "csivol-d734be860c": "C S I volume D seven three four B E eight six zero C",
    "csivol-628ecf5101": "C S I volume six two eight E C F five one zero one",
    "DFBUGS-12672": "D F bugs twelve six seven two",
    "DFBUGS-12695": "D F bugs twelve six nine five",
    "RestoredByRamen": "Restored By Ramen",
    "ramen-restore": "ramen restore",
    "volumereplicationgroups.ramendr.openshift.io/ramen-restore": "volume replication groups, ramen D R dot openshift dot I O, slash ramen restore",
    "8e8261f5": "eight E eight two six one F five",
    "d8e7df1b": "D eight E seven D F one B",
    "4206577": "four million two hundred six thousand five hundred seventy-seven",
    "b2421650": "B two four two one six five zero",
    "2333ae5e": "two three three three A E five E",
    "claimRef.uid": "claim ref U I D",
    "APIVersion": "A P I version",
    "ResourceVersion": "resource version",
    "dell-drpolicy-430-15m": "dell D R policy four thirty fifteen M",
    "4,206,577": "four million two hundred six thousand five hundred seventy-seven",
}
NO_SPLIT = {"OpenShift", "PowerStore", "GitOps", "KubeVirt", "NetApp"}
ACRONYMS = {"DRPC", "VRG", "VRGs", "PVC", "PVCs", "PV", "PVs", "VMI", "VM", "VMs",
             "UTC", "RPO", "ACM", "CSI", "TCP", "OS", "API", "DR", "YAML", "ID", "OCP", "CDI", "SSH",
             "CNCF", "RBD", "CSM", "USB", "RTO", "DNS", "LUN", "OADP", "RWO", "OS", "IP"}


def split_camel(word: str) -> str:
    # ApplicationSet -> Application Set, DRPlacementControl -> D R Placement Control
    m = re.match(r"^([A-Z]{2,})([A-Z][a-z].*)$", word)
    if m:
        return " ".join(m.group(1)) + " " + split_camel(m.group(2))
    if re.search(r"[a-z][A-Z]", word):
        return re.sub(r"(?<=[a-z])(?=[A-Z])", " ", word)
    return word


ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = {2: "twenty", 3: "thirty", 4: "forty", 5: "fifty"}


def num_words(n: int) -> str:
    if n < 20:
        return ONES[n]
    t, o = divmod(n, 10)
    return TENS[t] + ("" if o == 0 else "-" + ONES[o])


def time_words(m: re.Match) -> str:
    h, mi, s = int(m.group(1)), int(m.group(2)), m.group(3)
    minute = "hundred" if mi == 0 else ("oh " + ONES[mi] if mi < 10 else num_words(mi))
    out = f"{num_words(h)} {minute}"
    if s:
        out += f" and {num_words(int(s))} seconds"
    return out


def speakable(text: str) -> str:
    t = " ".join(text.split())
    t = re.sub(r"\b(\d{1,2}):(\d{2})(?::(\d{2}))?\b", time_words, t)
    for k in sorted(SPOKEN, key=len, reverse=True):
        t = re.sub(r"(?<![\w-])" + re.escape(k) + r"(?![\w-])", SPOKEN[k], t)
    t = re.sub(r"(?<![\w-])rhel9(?!\w)", "R H E L nine", t)
    words = []
    for w in re.split(r"(\s+)", t):
        core = w.strip(".,;:!?")
        if core in ACRONYMS:
            plural = core.endswith("s") and core[:-1] in ACRONYMS
            spoken = " ".join(core[:-1]) + "s" if plural else " ".join(core)
            w = w.replace(core, spoken)
        elif core in NO_SPLIT:
            pass
        elif re.fullmatch(r"[A-Za-z]+", core):
            w = w.replace(core, split_camel(core))
        words.append(w)
    return "".join(words)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("ticket")
    ap.add_argument("--chapters", default="")
    ap.add_argument("--beats", default="", help="comma-separated beat ids to (re)generate only")
    ap.add_argument("--voice", default="af_heart")
    ap.add_argument("--speed", type=float, default=1.0)
    ap.add_argument("--lang", default="en-us")
    ap.add_argument("--models-dir", default=MODELS, help="directory holding kokoro-v1.0.onnx and voices-v1.0.bin")
    ap.add_argument("--out-dir", default="", help="WAV output directory (default public/audio/<ticket>)")
    ap.add_argument("--timing-out", default="", help="timing JSON path (default src/<ticket>/timing.json)")
    ap.add_argument("--env-out", default="", help="TTS environment JSON path (default src/<ticket>/tts-env.json)")
    ap.add_argument("--phonemes-out", default="", help="optional JSON with speakable text and phonemes per beat")
    ap.add_argument("--model-release", default="", help="model release tag (default from tools/tts-pin.json)")
    ap.add_argument("--allow-stack-change", action="store_true", help="permit a stack different from the ticket's tts-env.json")
    ap.add_argument("--dry-run", action="store_true", help="print speakable text only")
    ap.add_argument("--phonemes", action="store_true", help="with --dry-run, print phonemes for mixed letter-digit tokens")
    ap.add_argument("--timing-only", action="store_true", help="refresh pause_after values without regenerating audio")
    ap.add_argument("--prune", action="store_true", help="drop timing.json entries whose beat id is no longer in beats.yaml")
    a = ap.parse_args()

    beats = yaml.safe_load(open(os.path.join(ROOT, a.ticket, "beats.yaml")))["beats"]
    all_ids = {str(b["id"]) for b in beats}
    chapters = {c.strip() for c in a.chapters.split(",") if c.strip()}
    if chapters:
        beats = [b for b in beats if str(b["id"]).split(".")[0] in chapters]
    only = {x.strip() for x in a.beats.split(",") if x.strip()}
    if only:
        beats = [b for b in beats if str(b["id"]) in only]

    if a.dry_run:
        kokoro = None
        if a.phonemes:
            models_dir = os.path.abspath(os.path.expanduser(a.models_dir))
            kokoro = Kokoro(os.path.join(models_dir, "kokoro-v1.0.onnx"), os.path.join(models_dir, "voices-v1.0.bin"))
        for b in beats:
            text = speakable(b["narration"])
            print(f"[{b['id']}] {text}\n")
            if kokoro:
                tokens = sorted({
                    token
                    for token in re.findall(r"[A-Za-z0-9][A-Za-z0-9./_-]*", str(b["narration"]))
                    if re.search(r"\d", token) and re.search(r"[A-Za-z]", token)
                })
                for token in tokens:
                    spoken = speakable(token)
                    print(f"  {token} -> {spoken} -> {kokoro.tokenizer.phonemize(spoken, a.lang)}")
        return 0

    models_dir = os.path.abspath(os.path.expanduser(a.models_dir))
    out_dir = a.out_dir or os.path.join(ROOT, "public", "audio", a.ticket)
    timing_path = a.timing_out or os.path.join(ROOT, "src", a.ticket, "timing.json")
    env_out = a.env_out or os.path.join(ROOT, "src", a.ticket, "tts-env.json")
    release = a.model_release or pinned_model_release()
    check_model_against_pin(models_dir, release)
    if not a.allow_stack_change:
        check_ticket_stack(env_out, models_dir, release)

    kokoro = Kokoro(os.path.join(models_dir, "kokoro-v1.0.onnx"), os.path.join(models_dir, "voices-v1.0.bin"))
    os.makedirs(out_dir, exist_ok=True)
    timing = json.load(open(timing_path)) if os.path.exists(timing_path) else {}
    phonemes = {}
    rate = 24000

    if a.prune:
        for k in [k for k in timing if k not in all_ids]:
            del timing[k]
            print(f"pruned {k}")
        beats = []

    if a.timing_only:
        for b in beats:
            bid = str(b["id"])
            if bid in timing:
                timing[bid]["pause"] = float(b.get("pause_after", DEFAULT_PAUSE))
        beats = []

    for b in beats:
        bid = str(b["id"])
        text = speakable(b["narration"])
        samples, rate = kokoro.create(text, voice=a.voice, speed=a.speed, lang=a.lang)
        sf.write(os.path.join(out_dir, f"{bid}.wav"), samples, rate)
        timing[bid] = {"seconds": round(len(samples) / rate, 3), "voice": a.voice, "pause": float(b.get("pause_after", DEFAULT_PAUSE))}
        if a.phonemes_out:
            phonemes[bid] = {"speakable": text, "phonemes": kokoro.tokenizer.phonemize(text, a.lang)}
        print(f"{bid}: {timing[bid]['seconds']}s", flush=True)

    directory = os.path.dirname(timing_path)
    if directory:
        os.makedirs(directory, exist_ok=True)
    with open(timing_path, "w") as f:
        json.dump(dict(sorted(timing.items(), key=lambda kv: [int(x) for x in kv[0].split(".")])), f, indent=2)
    if a.phonemes_out:
        with open(a.phonemes_out, "w") as f:
            json.dump(phonemes, f, indent=2)
            f.write("\n")
    write_env(env_out, models_dir, release, a.voice, a.speed, a.lang, rate)
    return 0


if __name__ == "__main__":
    sys.exit(main())
