'use strict';
(() => {
  const setup = 'https://docs.google.com/document/d/1npumTvaf2SRj2wdEUoBBuYLZXwqXxJNUvY3SNqrLfe0/edit';
  const notes = 'https://docs.google.com/document/d/1Lk82_-zfwNNajqDp2uIUlJI2VuKwxwW63QeafuF0Z1c/edit?tab=t.0';
  const repo = 'https://github.com/elsapassaro/ramendr-starter-kit';
  const sha = 'e6237efd8cba2c68908cf351c7b779d53be654f9';
  const odfAppSet = 'https://docs.redhat.com/en/documentation/red_hat_openshift_data_foundation/4.22/html/configuring_openshift_data_foundation_disaster_recovery_for_openshift_workloads/rdr-solution#creating-applicationset-application_manage-rdr';
  const configs = {
    291: {title:'RHEL discovered application',status:'Closed',ns:'hammerdb',vm:'hammerdb-rhel9',drpc:'hammerdb-drpc',placement:'hammerdb-placement',db:'PostgreSQL 16',hdb:'4.12',managed:false,windows:false,anim:'https://github.com/ugreener/animations/releases/tag/virtdr-291-anim'},
    292: {title:'RHEL GitOps-managed application',status:'Closed',ns:'gitops-vms',vm:'hammerdb-rhel9',drpc:'dell-vm-drpc',placement:'dell-vm-placement',db:'PostgreSQL 16',hdb:'5.0',managed:true,windows:false,anim:'https://github.com/ugreener/animations/releases/tag/virtdr-292-anim'},
    293: {title:'Windows discovered application',status:'Closed',ns:'hammerdb-win',vm:'hammerdb-win',drpc:'hammerdb-win-drpc',placement:'hammerdb-win-placement',db:'SQL Server 2022 Express',hdb:'5.0',managed:false,windows:true},
    294: {title:'Windows GitOps-managed application',status:'Closed',ns:'gitops-vms-win',vm:'windows-hammerdb',disk:'hammerdb-win',drpc:'dell-win-drpc',placement:'dell-win-placement',appset:'dell-win-workload',path:'workloads-win',hubdr:'hub-dr-win',task:'ramendr-dr-hammerdb',sha:'ebfa8ac57a8972e0d02311718af3b5a05bb9c796',db:'SQL Server 2022 Express',hdb:'5.0',managed:true,windows:true}
  };
  const id = document.body.dataset.flow, c = configs[id];
  c.disk=c.disk||c.vm; c.appset=c.appset||'dell-vm-workload'; c.path=c.path||'workloads'; c.hubdr=c.hubdr||'hub-dr'; c.task=c.task||'RamenDR-HammerDB'; c.sha=c.sha||sha;
  // Managed ApplicationSet DRPCs live with their Placement in the ArgoCD namespace and their VRG in the app namespace.
  const hubNs = c.managed ? 'openshift-gitops' : 'openshift-dr-ops';
  const vrgNs = c.managed ? c.ns : 'openshift-dr-ops';
  const configuration = document.body.dataset.view === 'configuration';
  const viewTitle = configuration ? 'Pre-failover configuration' : 'Failover flow';
  const esc = s => String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const jira = key => `<a href="https://redhat.atlassian.net/browse/${key}">${key}</a>`;
  const stage = (title,kind,owner,summary,items,gate) => ({title,kind,owner,summary,items,gate});
  const stages = [
    stage('Inventory and ownership','hub','Hub + both spokes','Identify the exact protected application, both disks and the active DR direction.',[
      `Record DRPC ${c.drpc}, its Placement reference, protected namespace ${c.ns}, VM ${c.vm}, both DataVolumes/PVCs and current source VMI.${c.windows&&c.managed?' Disk PVCs are hammerdb-win-rootdisk/-datadisk; the VM is windows-hammerdb.':''}`,
      'Read owner references and selectors. Map PlacementDecision, VRG, VolumeReplication, ManifestWork, ManagedClusterView and ProtectedApplicationView where used. Record installed controller versions and readiness.',
      'Either direction is valid: spoke-0 (edge95, VSA-A) to spoke-1 (edge97, VSA-B) or the reverse. Home baseline is spoke-0. The source is wherever the workload runs when the test starts; read the live PlacementDecision and VM location and record the actual source and target clusters and arrays.',
      'Discover current namespaces and console scopes. Hub CR views do not substitute for spoke-local VM, VRG or storage views.'
    ],'Complete the dependency/evidence map before initiation.'),
    stage(c.managed?'Prove GitOps handoff':'Prove object recovery', 'hub',c.managed?'ACM + ApplicationSet + Argo CD':'Ramen + OADP / Velero',c.managed?'A real generated Application must follow PlacementDecision.':'VM configuration and dependencies must be recoverable independently of disk replication.',c.managed?[
      'Verify both spokes are registered through GitOpsCluster argo-acm-clusters, its registration Placement all-openshift-clusters carries the unreachable/unavailable tolerations, and each spoke has the gitops-admin ClusterRoleBinding for the pull-model Argo CD controller. Inspect registration metadata only, never Secret contents.',
      `Verify the pull-model ApplicationSet ${c.appset}, DR Placement ${c.placement} and DRPC ${c.drpc} are all in openshift-gitops, the generator reads acm-placement there, and a generated Application ${c.appset}-spoke-0 exists. Record source revision, workload path, destination, sync/health and operation status.`,
      'The workload path must not contain a Namespace manifest. If Argo CD owns gitops-vms it prunes the namespace on the source during failover, deleting the VRG before Secondary and leaving DRPC in FailedOver/Cleaning Up (first attempt from a temporary fork). The DRPC must not set protectedNamespaces.',
      'Require an external credential-provisioning path on the target. RHEL needs namespace-local cloudinit-hammerdb; Windows has a separate initialization/credential mechanism.',
      'The committed RHEL DRPC selects both disks with pvcSelector drprotection=true and does not enable kubeObjectProtection: Git and Argo CD recreate workload objects. Verify DRPC Protected and VRG ClusterDataProtected; both root and data PVCs must be protected.',
      c.windows?'Use the upstream clusters/dell-s4 workloads-win and hub-dr-win manifests (commit ebfa8ac), reusing hub-gitops and spoke-rbac from the RHEL set. The rootdisk clones from the spoke-0 golden PVC; target adoption of the restored PVC relies on the CDI DataVolumeClaimAdoption feature gate (enabled on both spokes) and must be shown by the failover.':'Use the upstream clusters/dell-s4 manifests (hub-gitops, hub-dr, spoke-rbac, workloads), following the ODF Regional-DR ApplicationSet procedure. Record the tested commit. Resolve the shared runner spoke-0/spoke-1 name gap described in Setup Step 11 before repeatable bootstrap.'
    ]:[
      'Require DRPC Protected=True, source VRG KubeObjectsReady=True and ClusterDataProtected=True, OADP DataProtectionApplication readiness and an Available BackupStorageLocation.',
      'Verify terminal Velero backup success or a controlled S3 archive read-back containing the VM, both DataVolumes and required dependencies. An empty Backup CR list does not establish that the stored archive is missing.',
      c.windows?'The Windows VM uses EFI/Hyper-V configuration, not cloud-init. Preserve its actual VM configuration and namespace-local dependencies.':'Preserve the VM, both DataVolumes and cloudinit-hammerdb Secret. Verify virt-freezer freeze/unfreeze hooks and SELinux labeling of /mnt/ramendr-data.',
      'MinIO readiness and storage metadata validation alone do not prove that the workload object archive completed.'
    ],c.managed?'BLOCK if generated Applications, destination credentials or controller ownership are unverified.':'BLOCK if VM restore/archive evidence is unverified.'),
    stage('Establish active writes','guest','Source guest + OpenShift Virtualization','Record a timestamped database baseline while the source VM is running.',[
      c.windows?`Verify MSSQL$SQLEXPRESS is Running and ${c.task} Scheduled Task is Running (AtStartup trigger). Record TPC-C SUM(d_next_o_id) and UTC capture time.`:'Verify ramendr-postgresql.service and ramendr-dr-hammerdb.service are active. Record TPC-C sum(d_next_o_id) and UTC capture time.',
      `Recorded HammerDB version: ${c.hdb}. The managed RHEL bootstrap left writers stopped; start them only as part of an authorized test and prove sustained count growth. Start the writer at least two scheduled sync cycles (about 25 minutes with a 15m rule) before the replication gate, so the gating syncs carry HammerDB writes.`,
      'Record guest database timezone, history timestamp range and database identity. Save source-side continuity/audit evidence for later comparison.',
      'Failover is crash-consistent with active writes. A reachable source is not assumed stopped or fenced. A pre/post aggregate count is only a baseline, not a loss measurement.'
    ],'Source VMI, database and writer must be verified; preserve source-side evidence.'),
    stage('Validate every replica','storage','Ramen + Dell csi-addons + both arrays','Correlate root and database disk replication with the live RPO.',[
      'Verify active DRPolicy and selected VolumeReplicationClass schedule. dr-policy-15m / powerstore-vrc-15m are the recorded baseline, not an assumption for a new run.',
      'For each backing disk, record source/destination volume IDs, replication-session resource IDs, state OK and no error/degraded condition.',
      'Two-sync gate (blocking): from PowerStore job history (GET /api/rest/job?resource_id=eq.<session>), require at least two COMPLETED scheduled "Sync replication session" jobs since the replication was created or last reversed, each carrying HammerDB writes (source history rows since the previous sync), no FAILED sync job, and every gap plus the latest sync within the RPO. A single last_sync_timestamp, the console "last synced" value and "Failover readiness: Ready" are not sufficient: on 2026-10-06 VSA-A silently skipped a newly created disk session\'s first scheduled sync while all three looked healthy.',
      `Run ugreener/scripts/dell_dr_check.py preflight${c.windows?' --os windows':''} shortly before Initiate; require OVERALL: PASS, click before its printed "Initiate before" deadline (oldest disk last sync + RPO - 60 s), and get the user\'s go after reviewing its full output.`,
      'Require DRCluster/DRPolicy validation and source protection. Correlate VRG DataProtected=False/Replicating with per-PVC conditions, actual array syncs, ClusterDataProtected and DRPC Protected; do not infer an S3 failure from that condition alone.',
      'Check array UI active alerts with acknowledged and unacknowledged alerts included. Verify node/path health, worker NQN identity, assigned-array sessions and CSI readiness for the affected disks.',
      'Record lastGroupSyncTime and final available storage-sync evidence for subsequent RPO analysis.'
    ],'BLOCK if even one backing volume or required object-recovery dependency is unverified.'),
    stage('Capture UI baseline','hub','Hub Fleet management + Core platform','Verify read-only controls and capture the complete controller chain.',[
      'Data Services > Disaster recovery: inspect Overview, Topology, Policies and Protected applications. Capture active policy, source/target relationship, expanded DRPC Details and each DR Status popover.',
      'Check popover contrast, step labels, title/progression consistency and documentation links. Capture and file discrepancies immediately before proceeding.',
      'Capture ManagedCluster availability, placement decision, relevant orchestration CRs and operator/controller readiness in the correct scope.',
      c.managed?'Also capture GitOps operator, actual ArgoCD instance, GitOpsCluster, ApplicationSet conditions and generated Application resource tree/destination.':'GitOps evidence is N/A unless it actually owns a recovery-path resource; capture OADP/Velero recovery dependencies on the spokes.',
      'Capture both spokes VM/VMI, VRG, per-disk replication, PVC/PV handles and storage/array views. Start an evidence index with UTC, workload, state, cluster, scope, resource and file path.'
    ],'Finish baseline UI and cross-operator checks before selecting Failover.'),
    stage('Initiate through hub UI','hub','Authorized user + Data Services console','Capture enabled Failover, the selected target cluster and the confirmation before submission.',[
      'Open the affected DRPC action menu and capture the enabled Failover option. A capability check does not authorize initiation.',
      'With explicit test authorization, open Failover, select the peer (target) cluster, inspect warnings and the latest available recovery timestamp, then capture and submit the confirmation.',
      'Do not trigger through oc patch, annotations or another CLI mutation. Repair browser access if needed.',
      'Immediately capture post-initiation DRPC and relevant controller states. Retain timestamped command evidence as a supplement, not a substitute for UI captures.'
    ],'Initiation is a state change and requires explicit authorization.'),
    stage('Promote target disks','storage','Hub Ramen + target VRG + Dell CSI','Follow the DRPC to VRG to VolumeReplication to PowerStore handoff.',[
      'Observe actual phase/progression and conditions rather than assuming every run emits identical intermediate labels. Capture each meaningful transition, warning and error.',
      'Require target VRG Primary, both target VolumeReplications Primary and both target PVCs Bound to the expected VSA-B destination handles.',
      'Check PV node topology, VolumeAttachments, launcher mount events, CSI controller/node readiness and NVMe namespace visibility. Two live paths alone do not establish usable volume access.',
      'Keep source resources intact until target-copy checks pass. An unmapped replica without a PV can be legitimate before promotion; missing PV is not proof of an orphan.',
      'Repeat blocking Data Services read-only verification at this state and capture storage/controller upstream-downstream evidence.'
    ],'Target promotion is the mandatory gate before any source cleanup.'),
    stage(c.managed?'Reconcile application placement':'Authorize source cleanup',c.managed?'hub':'guest',c.managed?'PlacementDecision + ApplicationSet + Argo CD':'Source spoke only, separately authorized',c.managed?'Prove automatic source removal and target deployment using promoted disks.':'FailedOver / Cleaning Up is intermediate; remove source objects only after the gate.',c.managed?[
      'Observe PlacementDecision selecting the target cluster and a generated Application targeting that registered destination. Capture ApplicationSet conditions, deletion/creation handoff and Argo CD operation results.',
      'Verify the controller automatically cleans up source VM, DataVolume and PVC resources. Manual source deletion does not satisfy VIRTDR-'+id+' managed-app acceptance.',
      'Verify source workload termination and source VRG Secondary. Confirm no competing fixed-destination Application recreates the source workload.',
      'Verify target manifests bind promoted existing disks. Do not let CDI clone a new boot disk or provision a blank database disk over recovered state.',
      'If handoff stalls, stop and capture controller namespace-watch, registration, generator and ownership errors. Repair is a separate authorized action.'
    ]:[
      'Require separate explicit source-cleanup authorization after target promotion is proven. Failover authorization alone does not permit resource deletion.',
      'Confirm source cluster context before each action. Delete source VM gracefully and wait for its VMI to terminate.',
      'Delete source root/data DataVolumes before the PVCs they own. Do not manually delete PVs, array volumes, target resources or promoted VolumeReplications.',
      'Capture before/after each source VM, DataVolume and PVC deletion. Preserve timestamped command output and verify target disks remain intact.',
      'Force deletion or finalizer removal requires exact-object investigation and its own explicit authorization. Wait for source VRG Secondary and DRPC FailedOver/Completed.'
    ],c.managed?'Automatic reconciliation and recovered disk reuse must be evidenced.':'Do not confuse Cleaning Up with completion; destructive cleanup is separately authorized.'),
    stage('Boot and recover services','guest','Target OpenShift Virtualization + guest OS','Verify the recovered VMI and database auto-start on the target cluster.',[
      'Verify target VM/VMI Running, launcher ready, both recovered disks accessible, and final PlacementDecision on the target cluster.',
      c.windows?`Verify MSSQL$SQLEXPRESS and ${c.task}. SQL Server may auto-start after a 1-2 minute delay; inspect service/event evidence before any authorized manual intervention.`:'Verify ramendr-postgresql.service and ramendr-dr-hammerdb.service auto-started. Inspect bounded systemd status/journal if either fails.',
      c.windows?'Verify SQL Server crash recovery and that tpcc is queryable on the promoted data disk.':'Verify PostgreSQL WAL recovery and that tpcc is queryable from /mnt/ramendr-data/postgres/data.',
      'Confirm source workload is gone, source VRG Secondary, target VRG/VolumeReplications Primary and DRPC FailedOver/Completed. A running VM alone does not complete DR validation.'
    ],'Require both guest services and the completed protection/placement chain.'),
    stage('Measure RPO and continuity','guest','Recovered database + source/array evidence','Locate the exact write gap; distinguish recovered data from new target transactions.',[
      'Query history per minute around failover and establish the database timezone. Identify the last source-side row and first target-side row; calculate the gap duration.',
      'Count recovered rows between lastGroupSyncTime / verified last array sync and the last source row. Compare with source-side evidence to establish whether outstanding writes survived.',
      'Report configured RPO, actual sync age, last/first write timestamps, gap, recovered RPO-window count and the supported loss verdict.',
      `Run dell_dr_check.py postcheck${c.windows?' --os windows':''} --preflight <preflight JSON> --initiated <UTC>; its per-disk "last sync within RPO at Initiate" and "last 2 syncs before Initiate carried writes" results confirm the replication gate held at the click, and its "data loss within RPO" and "all source rows before last sync recovered" results are the RPO verdict. No source writes covered by a sync means the RPO was not demonstrated (FAIL). Manual queries may explain but never overturn it.`,
      'Recovered count growth mixes old data and new writes. If source-side evidence is insufficient, mark exact data loss unverified rather than asserting zero loss.',
      'Keep history intact. An optional quiesced test must stop writes before initiation and compare before target writer restart; it is a separately scoped alternative, not the active-write flow.'
    ],'A pre/post sum(d_next_o_id) comparison cannot replace history-gap analysis.')
  ];
  if(c.windows) stages.push(stage('Verify recovered desktop','guest','User RDP session','Confirm a booted Windows desktop without BSOD.',[
    'Ask the user to run ~/Repos/ugreener/scripts/rdp-hammerdb-win.sh spoke-<target> for the recorded discovered workload. For the managed variant, verify or adapt the actual service/namespace access path before using that script.',
    'Wait for user confirmation of a healthy desktop. Shutdown Event Tracker is expected after crash-consistent recovery and can be dismissed.',
    'Record the RDP result. Do not substitute SSH service checks for desktop/BSOD verification.'
  ],'Windows acceptance remains incomplete until the user confirms desktop recovery.'));
  stages.push(stage('Stop writer and seal evidence','guest','Target guest + final cross-scope capture','Preserve a queryable database while preventing further load-driven disk growth.',[
    c.windows?`Stop-ScheduledTask -TaskName ${c.task}; Disable-ScheduledTask -TaskName ${c.task}. Keep MSSQL$SQLEXPRESS running.`:'sudo systemctl disable --now ramendr-dr-hammerdb.service. Keep ramendr-postgresql.service running.',
    'Verify the writer is stopped/disabled and the transaction count is unchanged across two observations. Capture timestamped output.',
    'Repeat final Data Services tabs/popovers, DRPC, placement, application, protection/replication and controller readiness evidence. Record whether the active DRPolicy changed.',
    'Publish run results with before/after screenshot pairs, command evidence, RPO measurements, defects and unavailable views. Compare only applicable behavior with AWS/ODF; do not copy ODF thresholds, MirrorPeer/Submariner checks or cleanup scripts.',
    'End of this flow is recovery on the target cluster with writers stopped. Either direction satisfies the test; record the actual source and target. Relocate/failback is a separate test.'
  ],'Completion needs placement, protection, guest, RPO and final evidence, not only a success banner.'));
  const readinessStages = stages.splice(0, 5);
  if (configuration) stages.splice(0, stages.length, ...readinessStages);
  else stages.unshift(stage('Confirm configuration gates', 'hub', 'Configuration dashboard + fresh run evidence', 'Revalidate the documented baseline before initiating recovery.', [
    'Open the paired pre-failover configuration dashboard. Require verified ownership, object recovery or active GitOps handoff, source services and timestamped TPC-C baseline.',
    'Require every backing disk to pass the two-sync gate: at least two scheduled PowerStore sync jobs since the replication was created or reversed, each carrying HammerDB writes, no failed sync job, all gaps and the latest sync within the RPO. Retain source history evidence and sync timestamps for the later continuity comparison.',
    `Run dell_dr_check.py preflight${c.windows?' --os windows':''}; proceed only on OVERALL: PASS before its "Initiate before" deadline and after the user\'s go. The postcheck re-verifies the gate at the actual Initiate time from the array job history.`,
    'Complete baseline Data Services and cross-operator UI verification. A dated resource snapshot is not current test readiness.',
    'Resolve all managed-app blockers before proceeding.'
  ], 'All configuration gates must pass for this run; initiation requires explicit authorization.'));

  const rhelRead = `# Read-only examples. Context names are placeholders; map to real kubeconfigs.\noc --context=hub get drpc ${c.drpc} -n ${hubNs} -o yaml\noc --context=hub get protectedapplicationview ${c.drpc} -n ${hubNs} -o yaml\noc --context=hub get placementdecision ${c.placement}-decision-1 -n ${hubNs} -o yaml\noc --context=hub get drpolicy dr-policy-15m -o yaml\noc --context=hub get drcluster spoke-0 spoke-1 -o yaml\noc --context=source get vm,vmi,dv,pvc -n ${c.ns}\n# ${c.managed?'Managed VRGs live in the application namespace.':'Discovered VRGs live in openshift-dr-ops, separate from the protected PVC namespace.'}\noc --context=source get vrg ${c.drpc} -n ${vrgNs} -o yaml\noc --context=target get vrg ${c.drpc} -n ${vrgNs} -o yaml\noc --context=source get volumereplication -n ${c.ns} -o yaml\noc --context=target get volumereplication -n ${c.ns} -o yaml\noc --context=target get vm,vmi,dv,pvc -n ${c.ns}\noc --context=target get events -n ${c.ns} --field-selector=reason=FailedMount`;
  const sql = c.windows?`-- Read-only SQL Server queries in the recovered tpcc database.\n-- Replace time placeholders after establishing database timezone.\nSELECT CONVERT(VARCHAR(16), h_date, 120) AS minute, COUNT(*) AS rows\nFROM history WHERE h_date BETWEEN '<start>' AND '<end>'\nGROUP BY CONVERT(VARCHAR(16), h_date, 120) ORDER BY 1;\nSELECT MAX(h_date) FROM history;\nSELECT COUNT(*) FROM history\nWHERE h_date BETWEEN '<last_sync>' AND '<last_source_write>';\nSELECT SUM(d_next_o_id) AS total_orders FROM district;`:`-- Read-only PostgreSQL queries in the recovered tpcc database.\n-- Replace time placeholders after establishing database timezone.\nSHOW timezone;\nSELECT date_trunc('minute', h_date) AS minute, count(*) AS rows\nFROM history WHERE h_date BETWEEN '<start>' AND '<end>'\nGROUP BY 1 ORDER BY 1;\nSELECT max(h_date) FROM history;\nSELECT count(*) FROM history\nWHERE h_date BETWEEN '<last_sync>' AND '<last_source_write>';\nSELECT sum(d_next_o_id) FROM district;`;
  const snippet = `# Partial upstream ApplicationSet excerpt (commit ${c.sha.slice(0,7)}), not live state
metadata:
  name: ${c.appset}
  namespace: openshift-gitops
spec:
  generators:
    - clusterDecisionResource:
        configMapRef: acm-placement
        labelSelector:
          matchLabels:
            cluster.open-cluster-management.io/placement: ${c.placement}
        requeueAfterSeconds: 180
  template:
    metadata:
      name: dell-vm-workload-{{name}}
      labels:
        apps.open-cluster-management.io/pull-to-ocm-managed-cluster: "true"
      annotations:
        apps.open-cluster-management.io/ocm-managed-cluster: "{{name}}"
        apps.open-cluster-management.io/ocm-managed-cluster-app-namespace: openshift-gitops
        argocd.argoproj.io/skip-reconcile: "true"
    spec:
      source:
        repoURL: https://github.com/elsapassaro/ramendr-starter-kit.git
        targetRevision: ocp-4.22-rhdr-dell
        path: clusters/dell-s4/workloads   # no namespace.yaml
      destination:
        server: "{{server}}"
        namespace: gitops-vms
      syncPolicy:
        automated: {prune: true, selfHeal: true}
        syncOptions: [CreateNamespace=true, PruneLast=true]
# DRPC excerpt: openshift-gitops/${c.drpc}
#   placementRef: openshift-gitops/${c.placement}, preferredCluster: spoke-0
#   drPolicyRef: dr-policy-15m, pvcSelector: drprotection=true, no protectedNamespaces`;
  const resourceMap=c.windows&&c.managed?`# Configured in Git (upstream ocp-4.22-rhdr-dell, commit ebfa8ac) and live-verified 2026-10-08
Hub / openshift-gitops
  GitOpsCluster: argo-acm-clusters (shared with VIRTDR-292)
  ApplicationSet: dell-win-workload (pull model)
    Generated Application: dell-win-workload-spoke-0 (Synced/Healthy)
    Source: clusters/dell-s4/workloads-win (VM, DataVolumes, SSH + RDP Services; no Namespace)
  Placement: dell-win-placement (spoke-0 initial, tolerations)
  DRPC: dell-win-drpc (dr-policy-15m, pvcSelector drprotection=true) Deployed/Completed, Protected=True
Spoke-0 / gitops-vms-win
  VM windows-hammerdb, DataVolumes/PVCs hammerdb-win-rootdisk (45Gi, golden PVC clone) + hammerdb-win-datadisk (10Gi)
  VRG dell-win-drpc Primary; both VolumeReplications Primary (powerstore-vrc-15m)
  Services: windows-hammerdb (SSH NodePort), hammerdb-win-rdp (NodePort 30390)
  Guest: SQL Server 2022 Express (Automatic), writer task ramendr-dr-hammerdb (AtStartup)
Spoke-1 / gitops-vms-win
  VRG dell-win-drpc Secondary
`:c.managed?`# Configured in Git (upstream ocp-4.22-rhdr-dell, commit e6237ef)
Hub / openshift-gitops
  GitOpsCluster: argo-acm-clusters (Placement all-openshift-clusters, with tolerations)
  ApplicationSet: dell-vm-workload (pull model)
    Generated Application: dell-vm-workload-{{name}}
    Source: clusters/dell-s4/workloads (VM, DataVolumes, Service; no Namespace)
  Placement: dell-vm-placement (spoke-0 initial, tolerations)
  DRPC: dell-vm-drpc (dr-policy-15m, pvcSelector drprotection=true)
  ProtectedApplicationView: dell-vm-drpc (type ApplicationSet)
Hub / spoke-0 and spoke-1 (Ramen-generated, per spoke)
  ManifestWork: dell-vm-drpc-gitops-vms-vrg-mw, dell-vm-drpc-gitops-vms-ns-mw
  ManagedClusterView: dell-vm-drpc-gitops-vms-vrg-mcv
Both spokes
  ClusterRoleBinding: gitops-admin (cluster-admin for openshift-gitops-argocd-application-controller)
  gitops-vms / VolumeReplicationGroup: dell-vm-drpc
  gitops-vms / VM: ${c.vm}; DataVolume/PVC: ${c.disk}-rootdisk, ${c.disk}-datadisk
  gitops-vms / Secret: cloudinit-hammerdb (provisioned outside Git)
  OADP BackupStorageLocation: none (no kubeObjectProtection)

# Redeployed from the corrected repo, read-only check 2026-10-06
  Application dell-vm-workload-spoke-0: Synced/Healthy (source elsapassaro@ocp-4.22-rhdr-dell)
  DRPC openshift-gitops/dell-vm-drpc: Deployed/Completed, Protected=True, PeerReady=True
  VRG Primary on the home spoke, protecting rootdisk and datadisk; peer VRG Secondary
  Both VolumeReplications Primary; both PowerStore sessions OK
  HammerDB writer enabled; TPC-C transactions advancing
  Earlier fork-based attempt (dell-vm-workload-placement-drpc) removed`:`# Read-only resource identity snapshot, 2026-10-04
Hub / openshift-dr-ops
  DRPC: ${c.drpc}
  ProtectedApplicationView: ${c.drpc}
  Placement: ${c.placement}
  PlacementDecision: ${c.placement}-decision-1 (selected cluster changes with DR operations)
  DRPolicy reference: dr-policy-15m
  protectedNamespaces: [${c.ns}]
Hub / spoke-0 and spoke-1 (separate instances)
  ManifestWork: ${c.drpc}-openshift-dr-ops-vrg-mw
  ManagedClusterView: ${c.drpc}-openshift-dr-ops-vrg-mcv
Both spokes / openshift-dr-ops
  VolumeReplicationGroup: ${c.drpc}
Active spoke / ${c.ns}
  VM / VMI: ${c.vm}
  DataVolume / PVC: ${c.disk}-rootdisk
  DataVolume / PVC: ${c.disk}-datadisk
Both spokes / the OADP install namespace
  DataProtectionApplication: velero
  Backup / Restore: no current CRs (stored archive presence not established by this list)
  BackupStorageLocation: openshift-dr-ops--${c.drpc}--0----minio-on-hub
  BackupStorageLocation: openshift-dr-ops--${c.drpc}--1----minio-on-hub
  Both locations observed on both spokes
`;
  document.getElementById('app').innerHTML = `
    <nav><a href="../">Flow directory</a><a href="../../ramendr/">Environment</a>${Object.entries(configs).map(([n,v])=>`<a href="../virtdr-${n}/" ${n===id?'aria-current="page"':''}>${n}: ${v.title}</a>`).join('')}</nav>
    <h1>${jira('VIRTDR-'+id)} · ${viewTitle}</h1><p class="muted">${c.title} · Dell PowerStore · either direction (spoke-0 ⇄ spoke-1) · ${jira('VIRTDR-218')}</p>
    <nav aria-label="Scenario dashboards"><a href="configuration.html" ${configuration?'aria-current="page"':''}>Pre-failover configuration</a><a href="failover.html" ${!configuration?'aria-current="page"':''}>Failover flow</a>${c.anim?`<a href="${c.anim}" target="_blank" rel="noopener">Failover animation (video)</a>`:''}</nav>
    <div class="summary"><div class="panel"><span class="badge">Jira: ${c.status}</span><p>Status snapshot: ${c.windows&&c.managed?"2026-10-11":c.managed?"2026-10-07":"2026-10-06"}. ${c.managed&&!c.windows?'Run 1 (spoke-0 to spoke-1, 19:29 UTC): automatic GitOps source cleanup and recovery on promoted disks worked, but RPO FAILED because VSA-A silently skipped the datadisk\'s first scheduled sync. Rerun on 2026-10-07 PASSED behind the two-sync preflight gate: automatic GitOps cleanup, RPO within 900s (not zero loss). Details in the VIRTDR-292 run logs.':c.managed?'Failover run 2026-10-11 (spoke-0 to spoke-1, Initiate 13:51:50 UTC) PASSED: preflight 8/8, postcheck 17/17. Argo CD removed the source workload automatically and the VM recovered on the promoted VSA-B replicas. Data loss window 656s within the 900s RPO, all rows before the last sync recovered, SQL Server and writer auto-started, RDP desktop OK. Reverse replication healthy after reprotect. Run log and evidence attached to VIRTDR-294.':'Jira records this discovered-flow task as closed; consult recorded evidence for the tested run.'}</p></div><div class="panel"><b>${c.db} + HammerDB ${c.hdb}</b><p>VM: ${c.vm}<br>Protected namespace: ${c.ns}<br>DRPC: ${c.drpc}</p></div><div class="panel"><b>${c.managed?'Controller-managed recovery':'Discovered workload recovery'}</b><p>${c.managed?'PlacementDecision / ApplicationSet / Argo CD; automatic source cleanup is required.':'OADP/Velero object restore; separate authorization is required for source cleanup.'}</p></div></div>
    <div class="notice"><b>Evidence boundaries:</b> this is a procedure diagram with a read-only resource-identity snapshot from 2026-10-04, not continuous monitoring or a completed run record. Current workload placement changes with failover and relocate, so this page does not state which spoke runs each VM; read the live PlacementDecision and VM/VMI location. Do not confuse DRPC preferredCluster with current PlacementDecision. Home baseline remains spoke-0. Workload namespace names are scenario choices, not product requirements. No failover or cluster mutation is executed by this page.</div>
    ${c.windows&&!c.managed?'<div class="notice"><b>Windows result boundary:</b> Step 10 records deployment and protection, not a completed Windows failover. The Closed Jira snapshot is separate from Setup Doc test evidence. Recorded Placement: hammerdb-win-placement; verify the live DRPC placementRef.</div>':''}
    ${c.managed&&!c.windows?`<div class="notice"><b>Corrected managed layout:</b> following the <a href="${odfAppSet}">ODF 4.22 Regional-DR ApplicationSet procedure</a>, the pull-model ApplicationSet, DR Placement and DRPC are all in openshift-gitops, the DRPC uses pvcSelector without protectedNamespaces, and the workload path has no Namespace manifest. The first managed failover attempt (from a temporary fork whose workload owned gitops-vms) stalled in FailedOver/Cleaning Up because Ramen dropped the VRG finalizer but left pvc-vr-protection on the source PVC. It was removed, and the corrected configuration was redeployed on 2026-10-06 with both disks protected and writers active.</div>`:''}
    ${c.windows&&c.managed?'<div class="notice"><b>Windows managed layout:</b> same model as VIRTDR-292 (ApplicationSet, DR Placement and DRPC in openshift-gitops; no Namespace manifest). The VM name starts with "windows" because the shared HammerDB installer selects its Windows path by name. Open acceptance item: the golden PVC exists only on spoke-0, so recovery must adopt the Ramen-restored PVCs (CDI DataVolumeClaimAdoption) instead of re-cloning.</div>':''}
    <h2>Topology and the three independent recovery paths</h2>
    <div class="sites"><div class="site hub"><h3>Control plane · hub / edge36</h3><p>ManagedCluster objects are cluster-scoped on the hub. DRPC and Placement enrollment is in ${hubNs}${c.managed?' (managed ApplicationSet app)':' (discovered admin namespace)'}; ManifestWork delivery uses hub namespaces spoke-0/spoke-1. Ramen coordinates DR; DF Multicluster Orchestrator provides Data Services UI. MinIO stores metadata and object backup data.</p><p>${c.managed?'GitOps: ArgoCD registration, pull-model ApplicationSet, DR Placement and DRPC in openshift-gitops; spokes run Argo CD with the gitops-admin binding.':'Discovered: recover VM and dependencies through kube-object protection.'}</p></div><div class="site"><h3>Home site · spoke-0 / edge95</h3><p>Host-local subnet 192.168.130.0/24. Home cluster; source or target depending on the run, not a live placement claim. Ramen cluster controller, OpenShift Virtualization/CDI, OADP/Velero and PowerStore CSI/csi-addons.</p><p>VSA-A management 10.46.48.20<br>Storage 10.46.49.1 + 10.46.49.2, TCP/4420</p></div><div class="site storage"><h3>Recovery site · spoke-1 / edge97</h3><p>Host-local subnet 192.168.127.0/24. Peer cluster; source or target depending on the run. Verify actual worker topology and volume attachment.</p><p>VSA-B management 10.46.48.30<br>Storage 10.46.49.4 + 10.46.49.3, TCP/4420</p></div></div>
    <div class="table-wrap"><table><thead><tr><th>Path</th><th>Producer and consumer</th><th>What must be proven</th></tr></thead><tbody><tr><td>Storage data</td><td>Guest writes / source PVC / Dell CSI / VSA-A async replication / VSA-B / target PVC</td><td>Both disks recovered from replica handles; actual sync age within live RPO; usable NVMe namespaces and mounts.</td></tr><tr><td>DR control</td><td>UI / hub DRPC / DRPolicy / ManifestWork and views where used / spoke VRG / per-volume replication</td><td>Desired and observed generations, roles, conditions, placement and completion agree.</td></tr><tr><td>Application configuration</td><td>${c.managed?'Git revision / PlacementDecision / ApplicationSet / generated Application / Argo CD / target VM':'VM objects / OADP Velero backup / MinIO S3 / target object restore / target VM'}</td><td>${c.managed?'Correct destination and ownership; automatic source cleanup; promoted disk reuse; target credentials provisioned.':'Archive contains required objects; restore preserves boot configuration and dependencies; cleanup is separately authorized.'}</td></tr><tr><td>Metadata network</td><td>Spokes / hub HTTPS route and ACM cluster proxy / MinIO bucket ramen-metadata</td><td>Private CA trusted through configured system trust; validation and archive evidence. Host-local clone subnets do not imply direct cross-site pod networking.</td></tr></tbody></table></div>
    <h2>Start-to-finish flow</h2><p class="muted">Read left to right. Each connector is sequential procedure order, not a measured duration. Click a stage for detailed handoffs, acceptance gates and evidence.</p>
    <div class="toolbar"><button id="out" aria-label="Zoom out">Zoom out</button><span id="zoom">100%</span><button id="in" aria-label="Zoom in">Zoom in</button><button id="fit">Fit flow</button><button id="reset">100%</button><span class="muted">Horizontal scroll at full scale. Fit gives an overview; use 100% to read.</span></div>
    <div class="wrap" id="wrap"><div class="sizer" id="sizer"><div id="dia"><svg id="svg" aria-hidden="true"></svg>${stages.map((s,i)=>`<article class="stage" data-kind="${s.kind}" style="left:${30+i*370}px;top:35px"><span class="num">STEP ${String(i+1).padStart(2,'0')}</span><h3>${s.title}</h3><p>${s.summary}</p><small>${s.owner}</small><a href="#step-${i+1}">Details and gate</a></article>`).join('')}</div></div></div>
    <h2>Detailed handoffs and blocking gates</h2><div class="details">${stages.map((s,i)=>`<section class="panel detail" id="step-${i+1}"><span class="owner">${s.owner}</span><h3>${String(i+1).padStart(2,'0')} · ${s.title}</h3><ul>${s.items.map(t=>`<li>${esc(t)}</li>`).join('')}</ul><p class="gate">Gate: ${esc(s.gate)}</p></section>`).join('')}</div>
    <h2>Resource map and configuration evidence</h2><pre>${esc(resourceMap)}</pre>
    ${c.managed?`<p><a href="${repo}/blob/${c.sha}/clusters/dell-s4/${c.hubdr}/applicationset.yaml">Verified ApplicationSet source</a> · <a href="${repo}/blob/${c.sha}/clusters/dell-s4/${c.hubdr}/drpc.yaml">DRPC source</a> · <a href="${repo}/blob/${c.sha}/clusters/dell-s4/${c.path}/datavolumes.yaml">Initial disk provisioning source</a> · <a href="${repo}/blob/${sha}/clusters/dell-s4/hub-gitops/gitopscluster.yaml">GitOps registration</a> · <a href="${repo}/blob/${sha}/clusters/dell-s4/spoke-rbac/clusterrolebinding.yaml">Spoke RBAC</a> · <a href="${odfAppSet}">ODF ApplicationSet procedure</a></p><pre>${esc(snippet)}</pre><p class="muted">Upstream commit ${c.sha}. The initial blank data-disk and golden-image root provisioning must not replace recovered disks during failover. Repository content does not prove live Application source or an actively reconciled generator.</p>`:''}
    <h2>Read-only inspection and database examples</h2><div class="details"><section class="panel"><h3>Cluster-side inspection</h3><pre>${esc(rhelRead)}</pre>${c.managed?`<pre>${esc(`# Read-only, context is a placeholder; no Secret contents.\noc --context=hub get applicationset ${c.appset} -n openshift-gitops -o yaml\noc --context=hub get applications.argoproj.io -n openshift-gitops -o yaml\noc --context=hub get gitopscluster,placement -n openshift-gitops\noc --context=hub get placementdecision -n openshift-gitops -l cluster.open-cluster-management.io/placement=${c.placement} -o yaml\noc --context=spoke get clusterrolebinding gitops-admin`)}</pre>`:''}</section><section class="panel"><h3>RPO history-gap queries</h3><pre>${esc(sql)}</pre><p>Run SQL through the authenticated guest database client without exposing credentials. For SQL Server, use an input file to avoid nested shell quoting. Retain both source-side and recovered evidence.</p><p class="gate">Report: last source write, first target write, gap duration, sync timestamp/age, RPO-window count, continuity comparison and supported loss verdict.</p></section></div>
    <h2>Evidence capture map</h2><div class="table-wrap"><table><thead><tr><th>Surface</th><th>Baseline</th><th>Transitions / promotion gate</th><th>Completion</th></tr></thead><tbody>
    <tr><td>Hub Fleet / Data Services</td><td>All four tabs, policy, topology, expanded DRPC, status popover, enabled Failover</td><td>Target and confirmation; each meaningful phase/progression; repeat tabs, links, popovers and Details before next action</td><td>Expanded DRPC Completed, policy comparison, topology and placement</td></tr>
    <tr><td>Hub Fleet / application and clusters</td><td>ManagedClusters, PlacementDecision, application topology, relevant ManifestWork/views</td><td>Decision and delivery handoffs; source/target availability</td><td>Final selected cluster and resource ownership</td></tr>
    <tr><td>Hub Core / controllers and DR CRs</td><td>Actual installed operator versions/readiness, DRPC/DRPolicy/DRClusters, relevant orchestration objects</td><td>Changed conditions, observed generation, bounded events/logs and warnings</td><td>Controller readiness and consistent final conditions</td></tr>
    <tr><td>GitOps ${c.managed?'required':'normally N/A'}</td><td>${c.managed?'ArgoCD instance, GitOpsCluster, registration, ApplicationSet and generated Applications':'Inspect only if it actually owns a recovery dependency'}</td><td>${c.managed?'Destination switch, source cleanup and target sync/health; existing disk reuse':'No inferred GitOps handoff for discovered applications'}</td><td>${c.managed?'Target Application tree and no source ownership conflict':'Record applicability explicitly'}</td></tr>
    <tr><td>Spoke-local Core views</td><td>VRG, per-disk replication, VM/VMI, DV/PVC/PV, attachments, CSI/CDI and OADP</td><td>Target Primary and handles; before/after authorized mutations; source Secondary</td><td>Target Running / bound disks, controller health and protection/replication</td></tr>
    <tr><td>PowerStore UI + supplementary API</td><td>Both arrays, active alerts including both acknowledgment states, mappings, sessions and syncs</td><td>Per-volume promotion and usable worker namespace evidence</td><td>Actual replica handles, sessions, path state and array health</td></tr>
    <tr><td>Timestamped terminal / database evidence</td><td>Services, source VMI and TPC-C baseline</td><td>Commands paired to console captures; source stop and final sync timestamps</td><td>Guest auto-start, history gap, RPO result, writer stopped; Windows RDP confirmation</td></tr>
    </tbody></table></div><p class="muted">Use one session screenshot directory, 1920x1080 captures and ordered filenames identifying step, cluster, scope, resource and tab. Capture immediately before/after every authorized mutation; unchanged version pages need baseline/completion coverage. Mark inaccessible views unverified. Do not capture credentials or registration Secret contents.</p>
    <h2>Known history and diagnostic boundaries</h2><div class="panel"><p>${c.managed?'Setup Step 11: the first openshift-dr-ops attempt could not generate Applications; a later run with everything in openshift-gitops generated them and failed over, but stalled in Cleaning Up because the workload owned the gitops-vms Namespace. The repository now uses the corrected layout. Windows managed recovery is a new task; neither flow is established by the closed discovered tasks.':'Setup records discovered recovery and Jira marks this task Closed. Historical CLI attempts, old namespace layouts and workarounds are not the current test procedure.'}</p><p>${jira('VIRTDR-274')}: historical source-array handle resolution. ${jira('VIRTDR-287')}: discovered Cleaning Up stall was reclassified as expected source-cleanup behavior. ${jira('VIRTDR-290')}: historical promoted-volume NVMe discovery issue. Status snapshot from the RHEL subtask: all three Closed.</p><p>UI issues tracked under the parent include ${['308','309','310','313','314','315','316','318'].map(n=>jira('VIRTDR-'+n)).join(', ')}. These are historical references, not a claim that the current UI reproduces every defect. Capture discrepancies against the current baseline.</p><p>The Dell investigation notes contain earlier appliance deployment/reboot experiments and tentative iSCSI descriptions. The Setup Doc's later PowerStore NVMe/TCP configuration governs these diagrams. Do not infer a Ramen defect from stale addresses or old array symptoms.</p></div>
    <footer>Sources: ${jira('VIRTDR-218')} · ${jira('VIRTDR-'+id)} · <a href="${setup}">Setup Doc</a> · <a href="${notes}">Historical Dell notes</a> · <a href="${repo}/tree/ocp-4.22-rhdr-dell/clusters/dell-s4">Authoritative Dell workload branch</a> · <a href="https://github.com/RamenDR/ramen/blob/main/docs/usage.md">Ramen usage guide</a><p class="muted">Procedure/Jira snapshot: 2026-10-01. Resource identities and placement inspected read-only on hub/both spokes: 2026-10-04. This was not a health check or failover test. Results require run-specific evidence; failback is outside this failover flow.</p></footer>`;

  // Keep each dashboard focused, while sharing the scenario identity and evidence model.
  function removeSection(title) {
    const heading = [...document.querySelectorAll('#app > h2')].find(el => el.textContent === title);
    if (!heading) return;
    let next = heading.nextElementSibling;
    while (next && next.tagName !== 'H2' && next.tagName !== 'FOOTER') {
      const current = next; next = next.nextElementSibling; current.remove();
    }
    heading.remove();
  }
  if (configuration) {
    removeSection('Evidence capture map');
    const queries = [...document.querySelectorAll('h3')].find(el => el.textContent === 'RPO history-gap queries');
    queries.closest('section').remove();
    [...document.querySelectorAll('h2')].find(el=>el.textContent==='Start-to-finish flow').textContent='Pre-failover readiness gates';
    document.getElementById('fit').textContent='Fit readiness';
  } else {
    removeSection('Topology and the three independent recovery paths');
    removeSection('Resource map and configuration evidence');
  }
  document.title = `VIRTDR-${id} | ${c.title} | ${viewTitle}`;
  const dia=document.getElementById('dia'), svg=document.getElementById('svg'), sizer=document.getElementById('sizer'), wrap=document.getElementById('wrap');
  let z=1, height=0;
  const width=stages.length*370-20;
  function scale(){dia.style.transform=`scale(${z})`;sizer.style.width=`${width*z}px`;sizer.style.height=`${height*z}px`;document.getElementById('zoom').textContent=Math.round(z*100)+'%';}
  function draw(){
    const cards=[...dia.querySelectorAll('.stage')];height=Math.max(...cards.map(el=>el.offsetTop+el.offsetHeight))+35;
    dia.style.minWidth=width+'px';dia.style.height=height+'px';svg.setAttribute('width',width);svg.setAttribute('height',height);
    svg.innerHTML=cards.slice(0,-1).map((a,i)=>{const b=cards[i+1],x1=a.offsetLeft+a.offsetWidth,x2=b.offsetLeft,y1=a.offsetTop+a.offsetHeight/2,y2=b.offsetTop+b.offsetHeight/2;return `<path d="M${x1} ${y1} C${x1+40} ${y1},${x2-40} ${y2},${x2} ${y2}" fill="none" stroke="#58a6ff" stroke-width="2"/><circle cx="${x1}" cy="${y1}" r="3" fill="#58a6ff"/><circle cx="${x2}" cy="${y2}" r="4" fill="#58a6ff"/>`;}).join('');scale();
  }
  document.getElementById('in').onclick=()=>{z=Math.min(1.5,z+.1);scale();};
  document.getElementById('out').onclick=()=>{z=Math.max(.2,z-.1);scale();};
  document.getElementById('fit').onclick=()=>{z=Math.min(1,wrap.clientWidth/width);scale();};
  document.getElementById('reset').onclick=()=>{z=1;scale();};
  window.addEventListener('resize',draw);document.fonts.ready.then(draw);
  if (configuration) {
  const resourceStyles=document.createElement('link');resourceStyles.rel='stylesheet';resourceStyles.href='../resources.css';
  resourceStyles.onload=()=>{const resourceScript=document.createElement('script');resourceScript.src='../resources.js';document.head.append(resourceScript);};
  document.head.append(resourceStyles);
  }
})();
