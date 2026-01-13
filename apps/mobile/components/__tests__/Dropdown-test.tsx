import React from "react";
import { Text } from "react-native";
import renderer from "react-test-renderer";
import Dropdown from "../Dropdown";

const mockOptions = [
	{ label: "Option 1", value: "opt1" },
	{ label: "Option 2", value: "opt2" },
];

describe("Dropdown", () => {
	it("renders correctly", () => {
		const tree = renderer
			.create(
				<Dropdown
					value={""}
					onChange={() => {}}
					options={mockOptions}
					label="Select an option"
				/>,
			)
			.toJSON();
		expect(tree).toMatchSnapshot();
	});

	it("displays the correct label when no option is selected", () => {
		const component = renderer.create(
			<Dropdown
				value={""}
				onChange={() => {}}
				options={mockOptions}
				label="Select an option"
			/>,
		);

		const textInstance = component.root.find(
			(node) =>
				node.type === Text && node.props.children === "Select an option",
		);
		expect(textInstance).toBeTruthy();
	});

	it("displays the selected option label", () => {
		const component = renderer.create(
			<Dropdown
				value={"opt2"}
				onChange={() => {}}
				options={mockOptions}
				label="Select an option"
			/>,
		);

		const textInstance = component.root.find(
			(node) => node.type === Text && node.props.children === "Option 2",
		);
		expect(textInstance).toBeTruthy();
	});
});
