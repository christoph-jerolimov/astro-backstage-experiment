import { ReactRouterV6PageRouter } from '@backstage/frontend-adapter-react-router-v6';
import {
  createFrontendPlugin,
  createRouteRef,
  createSubRouteRef,
  PageBlueprint,
  SubPageBlueprint,
  useAppLocation,
  useAppNavigate,
  useRouteRef,
  useRouteRefParams,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Link, Text } from '@backstage/ui';
import { RiFolder3Line, RiTeamLine } from '@remixicon/react';
import { Route, Routes } from 'react-router-dom';

const projects = [
  { id: 'apollo', title: 'Apollo', lead: 'ada' },
  { id: 'gemini', title: 'Gemini', lead: 'grace' },
];
const members = [
  { id: 'ada', name: 'Ada', role: 'Lead' },
  { id: 'grace', name: 'Grace', role: 'Lead' },
  { id: 'linus', name: 'Linus', role: 'Developer' },
];

// A route ref is the address of an extension with a path: a page or a sub-page.
const projectsRouteRef = createRouteRef();
const teamRouteRef = createRouteRef();
const membersRouteRef = createRouteRef();
const rolesRouteRef = createRouteRef();

// A sub-route ref is an address below a route ref. No extension has its path: the component
// of the parent renders it. The path starts with a slash and can have parameters.
const projectRouteRef = createSubRouteRef({ parent: projectsRouteRef, path: '/:projectId' });
const memberRouteRef = createSubRouteRef({ parent: membersRouteRef, path: '/:memberId' });

/** Shows the path of the app. An embedded app has no address bar. */
function Where() {
  const { pathname } = useAppLocation();
  return (
    <Text as="p" color="secondary" role="status">
      The app is at <code>{pathname}</code>.
    </Text>
  );
}

function ProjectList() {
  // The hook returns a function that makes the path, from the parameters of the route.
  const projectLink = useRouteRef(projectRouteRef);
  return (
    <Flex direction="column" gap="2" role="list" aria-label="Projects">
      {projects.map((project) => (
        <Box key={project.id} role="listitem">
          <Link href={projectLink?.({ projectId: project.id }) ?? '/'}>{project.title}</Link>
        </Box>
      ))}
    </Flex>
  );
}

function ProjectDetails() {
  // The parameters of the current location, with the names and types of the route.
  const { projectId } = useRouteRefParams(projectRouteRef);
  const project = projects.find((candidate) => candidate.id === projectId);
  const projectsLink = useRouteRef(projectsRouteRef);
  // A route in a sub-page of another page. The link is made the same way.
  const memberLink = useRouteRef(memberRouteRef);
  // Navigation from code. It takes a path of the app, as the functions of route refs return.
  const navigate = useAppNavigate();
  return (
    <Flex direction="column" gap="2" align="start">
      <Text as="p" variant="title-small">
        {project ? `Project ${project.title}` : `No project ${projectId}`}
      </Text>
      {project && (
        <Link href={memberLink?.({ memberId: project.lead }) ?? '/'}>The lead of the project</Link>
      )}
      <Button variant="secondary" onPress={() => navigate(projectsLink?.() ?? '/')}>
        Back to all projects
      </Button>
    </Flex>
  );
}

function ProjectsPage() {
  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        {/*
          The page gets all paths below its own. What is left of the path is for the page: the
          adapter gives it to React Router, and the routes here are relative to the page.
        */}
        <ReactRouterV6PageRouter>
          <Routes>
            <Route path="/" element={<ProjectList />} />
            <Route path={projectRouteRef.path} element={<ProjectDetails />} />
          </Routes>
        </ReactRouterV6PageRouter>
        <Where />
      </Flex>
    </Box>
  );
}

function MembersTab() {
  const memberLink = useRouteRef(memberRouteRef);
  const rolesLink = useRouteRef(rolesRouteRef);
  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex gap="4" role="list" aria-label="Members">
          {members.map((member) => (
            <Box key={member.id} role="listitem">
              <Link href={memberLink?.({ memberId: member.id }) ?? '/'}>{member.name}</Link>
            </Box>
          ))}
        </Flex>
        {/* In a sub-page, the adapter starts below the path of the sub-page. */}
        <ReactRouterV6PageRouter>
          <Routes>
            <Route path="/" element={<Text as="p">Choose a member.</Text>} />
            <Route path={memberRouteRef.path} element={<MemberDetails />} />
          </Routes>
        </ReactRouterV6PageRouter>
        <Link href={rolesLink?.() ?? '/'}>All roles</Link>
        <Where />
      </Flex>
    </Box>
  );
}

function MemberDetails() {
  const { memberId } = useRouteRefParams(memberRouteRef);
  const member = members.find((candidate) => candidate.id === memberId);
  return (
    <Text as="p">{member ? `${member.name} is a ${member.role}.` : `No member ${memberId}`}</Text>
  );
}

function RolesTab() {
  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Text as="p">Lead, Developer</Text>
        <Where />
      </Flex>
    </Box>
  );
}

/** A page with a loader: one extension for `/projects` and everything below it. */
const projectsPage = PageBlueprint.make({
  params: {
    path: '/projects',
    title: 'Projects',
    icon: <RiFolder3Line />,
    routeRef: projectsRouteRef,
    loader: async () => <ProjectsPage />,
  },
});

/** A page without a loader: its sub-pages are the tabs, each with a path below `/team`. */
const teamPage = PageBlueprint.make({
  name: 'team',
  params: {
    path: '/team',
    title: 'Team',
    icon: <RiTeamLine />,
    routeRef: teamRouteRef,
  },
});

const membersSubPage = SubPageBlueprint.make({
  name: 'members',
  // The default is the page without a name, `page:projects`. These belong to the team page.
  attachTo: { id: 'page:projects/team', input: 'pages' },
  params: {
    path: 'members',
    title: 'Members',
    // With a route ref, other pages can link to the tab.
    routeRef: membersRouteRef,
    loader: async () => <MembersTab />,
  },
});

const rolesSubPage = SubPageBlueprint.make({
  name: 'roles',
  attachTo: { id: 'page:projects/team', input: 'pages' },
  params: {
    path: 'roles',
    title: 'Roles',
    routeRef: rolesRouteRef,
    loader: async () => <RolesTab />,
  },
});

export const projectsPlugin = createFrontendPlugin({
  pluginId: 'projects',
  // The routes that other plugins may link to, with their names for the bindings of the app.
  routes: { root: projectsRouteRef, project: projectRouteRef, team: teamRouteRef },
  extensions: [projectsPage, teamPage, membersSubPage, rolesSubPage],
});
