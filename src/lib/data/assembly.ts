// Which section seats which part of the 3D module, in scroll order. The scene in
// src/lib/assembly/scene.ts reads stage i as "part i has seated"; the page reads
// these to label callouts and the nav's sheet indicator.
export interface AssemblyStage {
	sectionId: string; // the <section id> whose scroll range seats this part
	part: string; // what the callout calls the part
	label: string; // the section's short name, used by the nav
}

export const stages: AssemblyStage[] = [
	{ sectionId: 'role', part: 'Secure element', label: 'Role' },
	{ sectionId: 'record', part: 'Shield can', label: 'Record' },
	{ sectionId: 'projects', part: 'Mainboard', label: 'Projects' },
	{ sectionId: 'credentials', part: 'Enclosure lid', label: 'Credentials' },
	{ sectionId: 'contact', part: 'Screws and tamper seal', label: 'Contact' }
];
