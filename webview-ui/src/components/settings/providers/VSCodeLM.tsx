import { useState, useCallback } from "react"
import { useEvent } from "react-use"

// kilocode_change start
import { Checkbox } from "vscrui"
// kilocode_change end

import type { ProviderSettings } from "@roo-code/types"

import { ExtensionMessage, LanguageModelChatSelector } from "@roo/ExtensionMessage"

import { useAppTranslation } from "@src/i18n/TranslationContext"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@src/components/ui"

import { inputEventTransform } from "../transforms"

type VSCodeLMProps = {
	apiConfiguration: ProviderSettings
	setApiConfigurationField: (field: keyof ProviderSettings, value: ProviderSettings[keyof ProviderSettings]) => void
}

export const VSCodeLM = ({ apiConfiguration, setApiConfigurationField }: VSCodeLMProps) => {
	const { t } = useAppTranslation()

	/* kilocode_change */
	const [vsCodeLmModels, setVsCodeLmModels] = useState<(LanguageModelChatSelector & { name?: string })[]>([])

	const handleInputChange = useCallback(
		<K extends keyof ProviderSettings, E>(
			field: K,
			transform: (event: E) => ProviderSettings[K] = inputEventTransform,
		) =>
			(event: E | Event) => {
				setApiConfigurationField(field, transform(event as E))
			},
		[setApiConfigurationField],
	)

	const onMessage = useCallback((event: MessageEvent) => {
		const message: ExtensionMessage = event.data

		switch (message.type) {
			case "vsCodeLmModels":
				{
					const newModels = message.vsCodeLmModels ?? []
					setVsCodeLmModels(newModels)
				}
				break
		}
	}, [])

	useEvent("message", onMessage)

	return (
		<>
			<div>
				<label className="block font-medium mb-1">{t("settings:providers.vscodeLmModel")}</label>
				{vsCodeLmModels.length > 0 ? (
					<Select
						value={
							apiConfiguration?.vsCodeLmModelSelector?.id ||
							(apiConfiguration?.vsCodeLmModelSelector
								? vsCodeLmModels.find(
										(m) =>
											m.vendor === apiConfiguration?.vsCodeLmModelSelector?.vendor &&
											m.family === apiConfiguration?.vsCodeLmModelSelector?.family,
									)?.id
								: "") ||
							""
						}
						onValueChange={handleInputChange("vsCodeLmModelSelector", (value) => {
							const model = vsCodeLmModels.find((m) => m.id === value)
							if (model) {
								return {
									vendor: model.vendor,
									family: model.family,
									version: model.version,
									id: model.id,
								}
							}
							return {}
						})}>
						<SelectTrigger className="w-full">
							<SelectValue placeholder={t("settings:common.select")} />
						</SelectTrigger>
						<SelectContent>
							{vsCodeLmModels.map((model) => (
								<SelectItem key={`${model.vendor}-${model.id}`} value={model.id ?? ""}>
									{model.name
										? `${model.vendor} / ${model.name}`
										: `${model.vendor} - ${model.family}`}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				) : (
					/* kilocode_change start */
					<div className="text-sm text-vscode-descriptionForeground">
						<p>{t("settings:providers.vscodeLmUnavailable")}</p>
						<p className="mt-2">{t("settings:providers.vscodeLmUnavailableInstructions")}</p>
					</div>
					/* kilocode_change end */
				)}
			</div>
			{/* kilocode_change start */}
			<div className="flex items-center gap-2 mt-4 mb-4">
				<Checkbox
					checked={apiConfiguration.vsCodeLmUseImageSupport ?? false}
					onChange={handleInputChange("vsCodeLmUseImageSupport", (checked) => checked)}>
					<span className="font-medium">{t("settings:providers.customModel.imageSupport.label")}</span>
				</Checkbox>
			</div>
			{/* kilocode_change end */}
			<div className="text-sm text-vscode-errorForeground">{t("settings:providers.vscodeLmWarning")}</div>
		</>
	)
}
